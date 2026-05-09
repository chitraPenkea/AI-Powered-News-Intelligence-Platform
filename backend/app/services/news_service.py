import httpx
import asyncio
from typing import List, Dict, Any
from app.core.config import get_settings
from app.models.article import ArticleCreate

settings = get_settings()

class NewsService:
    def __init__(self):
        self.api_key = settings.NEWSDATA_API_KEY
        self.base_url = "https://newsdata.io/api/1/news"

    async def fetch_news(self, query: str = "technology", language: str = "en", page: str = None) -> Dict[str, Any]:
        params = {
            "apikey": self.api_key,
            "q": query,
            "language": language,
        }
        if page:
            params["page"] = page

        async with httpx.AsyncClient() as client:
            for attempt in range(3):
                try:
                    response = await client.get(self.base_url, params=params, timeout=10.0)
                    response.raise_for_status()
                    return response.json()
                except (httpx.HTTPError, asyncio.TimeoutError) as e:
                    if attempt == 2:
                        raise e
                    await asyncio.sleep(1 * (attempt + 1))
        return {"results": []}

    def clean_article(self, data: Dict[str, Any]) -> ArticleCreate:
        # Basic cleaning and validation
        return ArticleCreate(
            article_id=data.get("article_id", ""),
            title=data.get("title", "No Title"),
            link=data.get("link", ""),
            description=data.get("description"),
            content=data.get("content"),
            pubDate=data.get("pubDate", ""),
            image_url=data.get("image_url"),
            source_id=data.get("source_id", "unknown"),
            category=data.get("category", []),
            country=data.get("country", []),
            language=data.get("language", "en")
        )

news_service = NewsService()
