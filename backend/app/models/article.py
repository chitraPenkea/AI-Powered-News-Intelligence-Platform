from pydantic import BaseModel, Field, field_validator
from typing import List, Optional, Any
from datetime import datetime

class AIResult(BaseModel):
    summary: str
    sentiment: str # Positive, Negative, Neutral
    insights: List[str]

class ArticleBase(BaseModel):
    article_id: str
    title: str
    link: str
    description: Optional[str] = None
    content: Optional[str] = None
    pubDate: str
    image_url: Optional[str] = None
    source_id: str
    category: List[str] = []
    country: List[str] = []
    language: str

class ArticleCreate(ArticleBase):
    ai_analysis: Optional[AIResult] = None
    processed: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

class Article(ArticleCreate):
    id: Optional[str] = Field(None, alias="_id")

    @field_validator("id", mode="before")
    @classmethod
    def convert_objectid(cls, v: Any) -> Optional[str]:
        if v is not None:
            return str(v)
        return v

    class Config:
        populate_by_name = True
