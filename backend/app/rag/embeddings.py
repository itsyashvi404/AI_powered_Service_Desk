import numpy as np
from sentence_transformers import SentenceTransformer
from app.config import settings
from app.utils.logger import get_logger

logger = get_logger("rag.embeddings")

_embedding_model_instance = None

def get_embedding_model() -> SentenceTransformer:
    """Singleton getter for the local SentenceTransformer model."""
    global _embedding_model_instance
    if _embedding_model_instance is None:
        logger.info(f"Loading local embedding model: '{settings.EMBEDDING_MODEL}'...")
        _embedding_model_instance = SentenceTransformer(settings.EMBEDDING_MODEL)
        logger.info("Embedding model loaded successfully.")
    return _embedding_model_instance

def embed_text(text: str) -> np.ndarray:
    """Generate a normalized 1D numpy vector for a single string."""
    model = get_embedding_model()
    embedding = model.encode(text, convert_to_numpy=True, normalize_embeddings=True)
    return embedding.astype("float32")

def embed_documents(texts: list[str]) -> np.ndarray:
    """Generate normalized 2D numpy matrix for a batch of strings."""
    if not texts:
        return np.empty((0, 384), dtype="float32")
    model = get_embedding_model()
    embeddings = model.encode(texts, convert_to_numpy=True, normalize_embeddings=True)
    return embeddings.astype("float32")
