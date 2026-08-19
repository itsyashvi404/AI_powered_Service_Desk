"""
This file is the "AI must be meaningful, not hard-coded" part of the assignment.

Two pieces, chained together (RAG-lite):
  1. find_similar()     -> TF-IDF cosine similarity over real historical tickets
                             pulled from the HF dataset. No LLM call, instant, in-memory.
  2. analyze_with_llm()  -> a real LLM call, grounded with the tickets #1 found,
                             constrained to a JSON schema so we never hand-parse text.

analyze_incident() orchestrates both and is the only function main.py calls.
It NEVER lets an AI failure break the app — on any exception it returns
ai_available=False and the incident stays fully usable manually.
"""

import os
import json
from dotenv import load_dotenv

import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from openai import OpenAI

load_dotenv()

groq_api_key = os.getenv("GROQ_API_KEY")
openai_api_key = os.getenv("OPENAI_API_KEY")
openai_api_base = os.getenv("OPENAI_API_BASE")

if groq_api_key:
    # Configure client for Groq API (fully OpenAI-compatible)
    client = OpenAI(
        api_key=groq_api_key,
        base_url=openai_api_base or "https://api.groq.com/openai/v1"
    )
    MODEL = os.getenv("LLM_MODEL", "llama-3.3-70b-versatile")
else:
    # Configure client for OpenAI API
    client = OpenAI(
        api_key=openai_api_key,
        base_url=openai_api_base
    )
    MODEL = os.getenv("LLM_MODEL", "gpt-4o-mini")

DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
DATA_PATH = os.path.join(DATA_DIR, "tickets_sample.csv")

# ---- module-level index, built once at startup by build_index() ----
_vectorizer: TfidfVectorizer | None = None
_tfidf_matrix = None
_historical_df: pd.DataFrame | None = None


# ---------------------------------------------------------------------------
# 1. HUGGING FACE DATASET INTEGRATION
# ---------------------------------------------------------------------------
def load_historical_tickets() -> pd.DataFrame:
    """
    First run: downloads the 'tickets' subset of mindweave/help-desk-tickets
    from Hugging Face, samples ~400 rows, and caches them to data/tickets_sample.csv
    so every later run is instant and offline.

    IMPORTANT — verify column names before your first real run:
        >>> from datasets import load_dataset
        >>> df = load_dataset("mindweave/help-desk-tickets", "tickets", split="train").to_pandas()
        >>> print(df.columns.tolist())
    Then adjust the candidate lists below (TITLE_CANDIDATES / DESC_CANDIDATES /
    etc.) if the real column names differ. The code below is written
    defensively so it won't crash either way, but the similarity search will
    only be as good as the text it actually finds.
    """
    if os.path.exists(DATA_PATH):
        df = pd.read_csv(DATA_PATH)
    else:

        from datasets import load_dataset

        ds = load_dataset("mindweave/help-desk-tickets", "tickets", split="train")
        df = ds.to_pandas()
        if len(df) > 400:
            df = df.sample(n=400, random_state=42).reset_index(drop=True)
        os.makedirs(DATA_DIR, exist_ok=True)
        df.to_csv(DATA_PATH, index=False)

    TITLE_CANDIDATES = ["subject", "title", "summary"]
    DESC_CANDIDATES = ["description", "body", "content", "issue"]
    CATEGORY_CANDIDATES = ["category", "category_name", "type"]
    RESOLUTION_CANDIDATES = ["resolution", "resolution_notes", "close_notes", "solution"]

    title_col = next((c for c in TITLE_CANDIDATES if c in df.columns), None)
    desc_col = next((c for c in DESC_CANDIDATES if c in df.columns), None)
    category_col = next((c for c in CATEGORY_CANDIDATES if c in df.columns), None)
    resolution_col = next((c for c in RESOLUTION_CANDIDATES if c in df.columns), None)

    df["text"] = (
        (df[title_col].fillna("").astype(str) if title_col else "")
        + " "
        + (df[desc_col].fillna("").astype(str) if desc_col else "")
    ).str.strip()

    # If neither title nor description was found, fall back to the whole row
    # stringified, so the index still has *something* to search over.
    empty_text_mask = df["text"].str.len() == 0
    if empty_text_mask.any():
        df.loc[empty_text_mask, "text"] = df.loc[empty_text_mask].astype(str).agg(" ".join, axis=1)

    df["category"] = df[category_col] if category_col else "Unknown"
    df["resolution"] = df[resolution_col].fillna("") if resolution_col else ""

    return df.reset_index(drop=True)


# ---------------------------------------------------------------------------
# 2. TF-IDF SIMILARITY SEARCH  ("AI connects incidents with support info")
# ---------------------------------------------------------------------------
def build_index():
    """Call once at FastAPI startup. Fitting TF-IDF on ~400 rows is instant."""
    global _vectorizer, _tfidf_matrix, _historical_df
    _historical_df = load_historical_tickets()
    _vectorizer = TfidfVectorizer(stop_words="english", max_features=5000)
    _tfidf_matrix = _vectorizer.fit_transform(_historical_df["text"])


def find_similar(query_text: str, k: int = 3) -> list[dict]:
    if _vectorizer is None:
        build_index()

    query_vec = _vectorizer.transform([query_text])
    sims = cosine_similarity(query_vec, _tfidf_matrix).flatten()
    top_idx = sims.argsort()[::-1][:k]

    results = []
    for i in top_idx:
        if sims[i] <= 0:
            continue  # don't surface zero-similarity "matches"
        row = _historical_df.iloc[i]
        snippet = (row["resolution"] or row["text"])[:200]
        results.append(
            {
                "id": str(row.get("ticket_id", i)),
                "category": str(row["category"]),
                "similarity": round(float(sims[i]), 3),
                "snippet": snippet,
            }
        )
    return results


# ---------------------------------------------------------------------------
# 3. THE ACTUAL LLM CALL  (structured JSON output, grounded in evidence)
# ---------------------------------------------------------------------------
ANALYSIS_SCHEMA = {
    "type": "object",
    "properties": {
        "category": {"type": "string"},
        "priority": {"type": "string", "enum": ["Low", "Medium", "High", "Critical"]},
        "summary": {"type": "string"},
        "possible_causes": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "cause": {"type": "string"},
                    "confidence": {"type": "string", "enum": ["Low", "Medium", "High"]},
                },
                "required": ["cause", "confidence"],
                "additionalProperties": False,
            },
        },
        "recommended_action": {"type": "string"},
        "reasoning": {"type": "string"},
    },
    "required": ["category", "priority", "summary", "possible_causes", "recommended_action", "reasoning"],
    "additionalProperties": False,
}


def analyze_with_llm(description: str, similar_tickets: list[dict]) -> dict:
    if similar_tickets:
        context = "\n".join(
            f"- Past ticket #{t['id']} (category={t['category']}, similarity={t['similarity']}): {t['snippet']}"
            for t in similar_tickets
        )
    else:
        context = "No closely similar past tickets were found in the historical dataset."

    system_prompt = (
        "You are an IT support triage assistant embedded in a service desk tool. "
        "You analyze a new incident using its description and relevant historical "
        "tickets retrieved for you. Ground your reasoning in that evidence — do not "
        "invent facts not implied by the description or the historical tickets. "
        "Use tentative language ('likely', 'possible') rather than certainty, because "
        "a human engineer must verify every suggestion before it is treated as fact. "
        "Respond only with JSON matching the given schema."
    )
    user_prompt = (
        f"New incident description:\n{description}\n\n"
        f"Relevant historical tickets (retrieved by similarity search, not guaranteed matches):\n{context}\n\n"
        "Analyze this incident."
    )

    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        response_format={
            "type": "json_schema",
            "json_schema": {"name": "incident_analysis", "schema": ANALYSIS_SCHEMA, "strict": True},
        },
    )
    return json.loads(response.choices[0].message.content)


# ---------------------------------------------------------------------------
# 4. ORCHESTRATOR — the only function main.py calls
# ---------------------------------------------------------------------------
def analyze_incident(description: str) -> dict:
    try:
        similar = find_similar(description, k=3)
        result = analyze_with_llm(description, similar)
        result["similar_tickets"] = similar
        result["ai_available"] = True
        return result
    except Exception as exc:  # noqa: BLE001 — intentionally broad: AI must never crash the app
        return {
            "category": None,
            "priority": None,
            "summary": None,
            "possible_causes": [],
            "recommended_action": None,
            "similar_tickets": [],
            "ai_available": False,
            "error": str(exc),
        }


def get_historical_count() -> int:
    return len(_historical_df) if _historical_df is not None else 0


def import_dataset(sample_size: int = 400) -> int:
    # pyrefly: ignore [missing-import]
    from datasets import load_dataset
    ds = load_dataset("mindweave/help-desk-tickets", "tickets", split="train")
    df = ds.to_pandas()
    if sample_size > 0 and len(df) > sample_size:
        df = df.sample(n=sample_size, random_state=42).reset_index(drop=True)
    os.makedirs(DATA_DIR, exist_ok=True)
    df.to_csv(DATA_PATH, index=False)
    
    # Rebuild index
    build_index()
    return len(df)

