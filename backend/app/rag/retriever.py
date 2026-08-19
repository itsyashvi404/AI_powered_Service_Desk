"""
RAG Retriever Service providing unified semantic search over FAISS indexes.
"""

from app.rag.vector_store import get_ticket_vector_store, get_kb_vector_store
from app.utils.logger import get_logger

logger = get_logger("rag.retriever")

def search_similar_tickets(query: str, top_k: int = 5) -> list[dict]:
    """Retrieve top K similar historical support tickets from FAISS index."""
    store = get_ticket_vector_store()
    logger.info(f"Searching historical tickets for query: '{query[:50]}...'")
    return store.search(query, top_k=top_k)

def search_knowledge_base(query: str, top_k: int = 5) -> list[dict]:
    """Retrieve top K relevant knowledge base articles from FAISS index."""
    store = get_kb_vector_store()
    logger.info(f"Searching knowledge base for query: '{query[:50]}...'")
    return store.search(query, top_k=top_k)

def search_all(query: str, top_k: int = 5) -> dict[str, list[dict]]:
    """Retrieve combined evidence from both historical tickets and knowledge articles."""
    tickets = search_similar_tickets(query, top_k=top_k)
    kb_articles = search_knowledge_base(query, top_k=top_k)
    return {
        "tickets": tickets,
        "knowledge_articles": kb_articles
    }
