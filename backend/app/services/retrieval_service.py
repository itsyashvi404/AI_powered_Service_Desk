from app.rag.retriever import search_similar_tickets, search_knowledge_base, search_all

def search_tickets_evidence(query: str, top_k: int = 5) -> list[dict]:
    return search_similar_tickets(query, top_k=top_k)

def search_kb_evidence(query: str, top_k: int = 5) -> list[dict]:
    return search_knowledge_base(query, top_k=top_k)

def search_combined_evidence(query: str, top_k: int = 5) -> dict[str, list[dict]]:
    return search_all(query, top_k=top_k)
