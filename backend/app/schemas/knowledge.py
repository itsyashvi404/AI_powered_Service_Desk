from datetime import datetime
from pydantic import BaseModel, ConfigDict

class KnowledgeArticleCreate(BaseModel):
    title: str
    content: str
    category: str
    service: str

class KnowledgeArticleUpdate(BaseModel):
    title: str | None = None
    content: str | None = None
    category: str | None = None
    service: str | None = None
    is_active: bool | None = None

class KnowledgeArticleResponse(BaseModel):
    id: int
    title: str
    content: str
    category: str
    service: str
    source: str
    file_path: str | None = None
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
