import os
import json
import pickle
import numpy as np
import faiss
from pathlib import Path
from app.config import settings
from app.rag.embeddings import embed_text, embed_documents
from app.utils.logger import get_logger

logger = get_logger("rag.vector_store")

class FAISSVectorStore:
    """Modular FAISS vector store wrapper with disk persistence and metadata mapping."""

    def __init__(self, index_name: str, dimension: int = 384):
        self.index_name = index_name
        self.dimension = dimension
        self.save_dir = settings.VECTOR_STORE_DIR / index_name
        self.index_path = self.save_dir / "index.faiss"
        self.metadata_path = self.save_dir / "metadata.pkl"
        
        self.index = None
        self.metadata: list[dict] = []
        self._initialize_or_load()

    def _initialize_or_load(self):
        """Load index and metadata from disk if present, else initialize new IndexFlatIP."""
        os.makedirs(self.save_dir, exist_ok=True)
        if self.index_path.exists() and self.metadata_path.exists():
            try:
                self.index = faiss.read_index(str(self.index_path))
                with open(self.metadata_path, "rb") as f:
                    self.metadata = pickle.load(f)
                logger.info(f"Loaded existing FAISS index '{self.index_name}' with {self.index.ntotal} vectors.")
                return
            except Exception as e:
                logger.warning(f"Failed to load FAISS index '{self.index_name}': {e}. Reinitializing...")
        
        # Use Inner Product (cosine similarity when vectors are normalized)
        self.index = faiss.IndexFlatIP(self.dimension)
        self.metadata = []
        logger.info(f"Initialized new FAISS index '{self.index_name}'.")

    def add_documents(self, documents: list[str], metadatas: list[dict]):
        """Embed and add a batch of text documents and associated metadata to FAISS."""
        if not documents:
            return
        
        embeddings = embed_documents(documents)
        self.index.add(embeddings)
        self.metadata.extend(metadatas)
        self.save()
        logger.info(f"Added {len(documents)} documents to FAISS index '{self.index_name}'. Total: {self.index.ntotal}")

    def add_single(self, document: str, metadata: dict):
        """Add a single document and metadata to FAISS."""
        self.add_documents([document], [metadata])

    def search(self, query: str, top_k: int = 5) -> list[dict]:
        """Perform semantic similarity search over FAISS index."""
        if self.index is None or self.index.ntotal == 0:
            return []
        
        query_vec = embed_text(query).reshape(1, -1)
        k = min(top_k, self.index.ntotal)
        distances, indices = self.index.search(query_vec, k)
        
        results = []
        for dist, idx in zip(distances[0], indices[0]):
            if idx < 0 or idx >= len(self.metadata):
                continue
            item = self.metadata[idx].copy()
            item["score"] = float(dist) # Cosine similarity score [-1.0, 1.0]
            results.append(item)
            
        return results

    def save(self):
        """Persist index and metadata to disk."""
        os.makedirs(self.save_dir, exist_ok=True)
        faiss.write_index(self.index, str(self.index_path))
        with open(self.metadata_path, "wb") as f:
            pickle.dump(self.metadata, f)

    def count(self) -> int:
        return self.index.ntotal if self.index else 0


# Singleton vector store accessors
_ticket_vector_store = None
_kb_vector_store = None

def get_ticket_vector_store() -> FAISSVectorStore:
    global _ticket_vector_store
    if _ticket_vector_store is None:
        _ticket_vector_store = FAISSVectorStore("ticket_index")
    return _ticket_vector_store

def get_kb_vector_store() -> FAISSVectorStore:
    global _kb_vector_store
    if _kb_vector_store is None:
        _kb_vector_store = FAISSVectorStore("kb_index")
    return _kb_vector_store
