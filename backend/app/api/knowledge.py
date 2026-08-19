from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.user import User, UserRole
from app.schemas.knowledge import KnowledgeArticleCreate, KnowledgeArticleUpdate, KnowledgeArticleResponse
from app.services.knowledge_service import (
    create_knowledge_article,
    update_knowledge_article,
    list_knowledge_articles,
    get_knowledge_article,
    delete_knowledge_article,
    reindex_knowledge_base
)
from app.security.dependencies import require_role

router = APIRouter(prefix="/knowledge", tags=["Knowledge Base"])

@router.get("", response_model=list[KnowledgeArticleResponse])
def get_knowledge_articles(
    category: str | None = Query(None),
    is_active: bool = Query(True),
    db: Session = Depends(get_db)
):
    """List knowledge base articles."""
    return list_knowledge_articles(db, category=category, is_active=is_active)

@router.get("/{article_id}", response_model=KnowledgeArticleResponse)
def get_article_by_id(article_id: int, db: Session = Depends(get_db)):
    """Fetch single knowledge article by ID."""
    return get_knowledge_article(db, article_id)

@router.post("", response_model=KnowledgeArticleResponse, status_code=status.HTTP_201_CREATED)
def create_article(
    payload: KnowledgeArticleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role([UserRole.SUPPORT_ENGINEER, UserRole.ADMIN]))
):
    """Create a new knowledge base article and update vector index."""
    return create_knowledge_article(db, payload)

@router.put("/{article_id}", response_model=KnowledgeArticleResponse)
def update_article(
    article_id: int,
    payload: KnowledgeArticleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role([UserRole.SUPPORT_ENGINEER, UserRole.ADMIN]))
):
    """Update a knowledge base article and trigger vector re-indexing."""
    return update_knowledge_article(db, article_id, payload)

@router.delete("/{article_id}", status_code=status.HTTP_204_NO_CONTENT)
def deactivate_article(
    article_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role([UserRole.SUPPORT_ENGINEER, UserRole.ADMIN]))
):
    """Deactivate a knowledge base article."""
    delete_knowledge_article(db, article_id)
    return None

@router.post("/reindex")
def trigger_vector_reindex(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role([UserRole.SUPPORT_ENGINEER, UserRole.ADMIN]))
):
    """Rebuild FAISS Knowledge Base vector index."""
    count = reindex_knowledge_base(db)
    return {
        "status": "success",
        "message": f"Successfully re-indexed {count} Knowledge Base articles in FAISS vector store."
    }
