from app.rag.embeddings import embed_text
from app.rag.retriever import search_knowledge_base, search_similar_tickets

def test_embeddings_generation():
    vec = embed_text("VPN connection authentication failure")
    assert vec is not None
    assert vec.shape == (384,)

def test_rag_retrieval():
    kb_results = search_knowledge_base("VPN authentication", top_k=2)
    assert isinstance(kb_results, list)
    
    ticket_results = search_similar_tickets("Outlook disconnected", top_k=2)
    assert isinstance(ticket_results, list)
