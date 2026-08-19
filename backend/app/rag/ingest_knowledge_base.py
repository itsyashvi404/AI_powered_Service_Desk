import os
import re
from pathlib import Path
from sqlalchemy.orm import Session

from app.config import settings
from app.database.database import SessionLocal, engine, Base
from app.models.knowledge_article import KnowledgeArticle
from app.rag.document_builder import build_kb_document
from app.rag.vector_store import get_kb_vector_store
from app.utils.logger import get_logger

logger = get_logger("rag.ingest_kb")

def parse_markdown_kb_file(file_path: Path) -> dict:
    """Parse a markdown knowledge base file into structured metadata and content."""
    text = file_path.read_text(encoding="utf-8")
    
    title_match = re.search(r"^#\s+(.+)$", text, re.MULTILINE)
    category_match = re.search(r"##\s+Category\s*\n+([^\n#]+)", text, re.IGNORECASE)
    service_match = re.search(r"##\s+Service\s*\n+([^\n#]+)", text, re.IGNORECASE)
    
    title = title_match.group(1).strip() if title_match else file_path.stem.replace("_", " ").title()
    category = category_match.group(1).strip() if category_match else "General"
    service = service_match.group(1).strip() if service_match else "General"
    
    return {
        "title": title,
        "content": text.strip(),
        "category": category,
        "service": service,
        "file_path": str(file_path.relative_to(settings.DATA_DIR))
    }

def ingest_knowledge_base_articles():
    """Ingest markdown files from data/knowledge_base/ into SQLite and FAISS KB Index."""
    logger.info("Starting Knowledge Base ingestion process...")
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()
    kb_store = get_kb_vector_store()
    
    kb_dir = settings.DATA_DIR / "knowledge_base"
    if not kb_dir.exists():
        logger.error(f"Knowledge base directory '{kb_dir}' does not exist.")
        return 0

    md_files = list(kb_dir.rglob("*.md"))
    logger.info(f"Found {len(md_files)} markdown files in {kb_dir}")
    
    documents = []
    metadatas = []
    
    for file_path in md_files:
        parsed = parse_markdown_kb_file(file_path)
        
        # Upsert in SQLite
        existing = db.query(KnowledgeArticle).filter(KnowledgeArticle.title == parsed["title"]).first()
        if existing:
            existing.content = parsed["content"]
            existing.category = parsed["category"]
            existing.service = parsed["service"]
            existing.file_path = parsed["file_path"]
            existing.is_active = True
            article_id = existing.id
        else:
            article = KnowledgeArticle(
                title=parsed["title"],
                content=parsed["content"],
                category=parsed["category"],
                service=parsed["service"],
                source="MARKDOWN",
                file_path=parsed["file_path"],
                is_active=True
            )
            db.add(article)
            db.flush()
            article_id = article.id
        
        db.commit()
        
        # Build document representation
        doc_str = build_kb_document(
            article_id=article_id,
            title=parsed["title"],
            content=parsed["content"],
            category=parsed["category"],
            service=parsed["service"]
        )
        documents.append(doc_str)
        metadatas.append({
            "type": "KNOWLEDGE_ARTICLE",
            "article_id": article_id,
            "title": parsed["title"],
            "category": parsed["category"],
            "service": parsed["service"],
            "content_snippet": parsed["content"][:300]
        })

    db.close()
    
    # Update FAISS index
    if documents:
        kb_store.add_documents(documents, metadatas)
        logger.info(f"Successfully ingested and indexed {len(documents)} Knowledge Articles.")
    
    return len(documents)

if __name__ == "__main__":
    ingest_knowledge_base_articles()
