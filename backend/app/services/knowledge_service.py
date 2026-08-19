from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.knowledge_article import KnowledgeArticle
from app.schemas.knowledge import KnowledgeArticleCreate, KnowledgeArticleUpdate
from app.rag.document_builder import build_kb_document
from app.rag.vector_store import get_kb_vector_store
from app.rag.ingest_knowledge_base import ingest_knowledge_base_articles
from app.utils.exceptions import EntityNotFoundException
from app.utils.logger import get_logger

logger = get_logger("services.knowledge")

def create_knowledge_article(db: Session, payload: KnowledgeArticleCreate) -> KnowledgeArticle:
    """Create knowledge base article in SQLite and index into FAISS."""
    article = KnowledgeArticle(
        title=payload.title,
        content=payload.content,
        category=payload.category,
        service=payload.service,
        source="MANUAL",
        is_active=True
    )
    db.add(article)
    db.commit()
    db.refresh(article)

    # Incrementally update FAISS index
    kb_store = get_kb_vector_store()
    doc_str = build_kb_document(
        article_id=article.id,
        title=article.title,
        content=article.content,
        category=article.category,
        service=article.service
    )
    metadata = {
        "type": "KNOWLEDGE_ARTICLE",
        "article_id": article.id,
        "title": article.title,
        "category": article.category,
        "service": article.service,
        "content_snippet": article.content[:300]
    }
    kb_store.add_single(doc_str, metadata)
    logger.info(f"Created and indexed new Knowledge Article #{article.id}: '{article.title}'")
    return article

def update_knowledge_article(db: Session, article_id: int, payload: KnowledgeArticleUpdate) -> KnowledgeArticle:
    """Update knowledge article and re-index vector store."""
    article = db.query(KnowledgeArticle).filter(KnowledgeArticle.id == article_id).first()
    if not article:
        raise EntityNotFoundException("KnowledgeArticle", article_id)

    if payload.title:
        article.title = payload.title
    if payload.content:
        article.content = payload.content
    if payload.category:
        article.category = payload.category
    if payload.service:
        article.service = payload.service
    if payload.is_active is not None:
        article.is_active = payload.is_active

    db.commit()
    db.refresh(article)

    # Trigger re-index of knowledge base
    reindex_knowledge_base(db)
    return article

def list_knowledge_articles(db: Session, category: str | None = None, is_active: bool = True) -> list[KnowledgeArticle]:
    """Query knowledge base articles."""
    query = db.query(KnowledgeArticle)
    if is_active:
        query = query.filter(KnowledgeArticle.is_active == True)
    if category:
        query = query.filter(KnowledgeArticle.category == category)
    return query.order_by(KnowledgeArticle.created_at.desc()).all()

def get_knowledge_article(db: Session, article_id: int) -> KnowledgeArticle:
    article = db.query(KnowledgeArticle).filter(KnowledgeArticle.id == article_id).first()
    if not article:
        raise EntityNotFoundException("KnowledgeArticle", article_id)
    return article

def delete_knowledge_article(db: Session, article_id: int) -> bool:
    """Deactivate knowledge article."""
    article = get_knowledge_article(db, article_id)
    article.is_active = False
    db.commit()
    return True

def reindex_knowledge_base(db: Session) -> int:
    """Rebuild full FAISS KB index from active SQLite articles and markdown files."""
    logger.info("Triggering full Knowledge Base re-index...")
    count = ingest_knowledge_base_articles()
    return count
