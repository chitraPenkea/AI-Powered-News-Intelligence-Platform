from fastapi import APIRouter, Depends, Query, HTTPException
from typing import List, Optional
from app.core.database import get_database
from app.models.article import Article, ArticleCreate
from app.services.news_service import news_service
from app.services.ai_service import ai_service
from datetime import datetime

router = APIRouter(prefix="/articles", tags=["articles"])

@router.get("/", response_model=List[Article])
async def get_articles(
    search: Optional[str] = Query(None),
    sentiment: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    limit: int = Query(20, le=100),
    offset: int = Query(0, ge=0),
    db = Depends(get_database)
):
    query = {}
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}}
        ]
    if sentiment:
        query["ai_analysis.sentiment"] = sentiment
    if category:
        query["category"] = category

    cursor = db.articles.find(query).sort("pubDate", -1).skip(offset).limit(limit)
    articles = await cursor.to_list(length=limit)
    return articles

@router.post("/sync")
async def sync_news(query: str = "technology", db = Depends(get_database)):
    try:
        news_data = await news_service.fetch_news(query=query)
        results = news_data.get("results", [])
        
        synced_count = 0
        for item in results:
            # Check for deduplication
            existing = await db.articles.find_one({"article_id": item.get("article_id")})
            if existing:
                continue
            
            article_data = news_service.clean_article(item)
            
            # AI Analysis
            ai_result = await ai_service.analyze_article(
                article_data.title,
                article_data.description or "",
                article_data.content or ""
            )
            article_data.ai_analysis = ai_result
            article_data.processed = True
            
            await db.articles.insert_one(article_data.model_dump())
            synced_count += 1
            
        return {"status": "success", "synced": synced_count}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/analytics")
async def get_analytics(db = Depends(get_database)):
    # Simple analytics: sentiment distribution
    pipeline = [
        {"$group": {"_id": "$ai_analysis.sentiment", "count": {"$sum": 1}}}
    ]
    cursor = db.articles.aggregate(pipeline)
    sentiment_data = await cursor.to_list(length=10)
    
    # Category distribution
    cat_pipeline = [
        {"$unwind": "$category"},
        {"$group": {"_id": "$category", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 5}
    ]
    cat_cursor = db.articles.aggregate(cat_pipeline)
    category_data = await cat_cursor.to_list(length=5)
    
    return {
        "sentiment": [{"label": item["_id"], "value": item["count"]} for item in sentiment_data if item["_id"]],
        "categories": [{"label": item["_id"], "value": item["count"]} for item in category_data]
    }

@router.post("/reprocess")
async def reprocess_articles(db = Depends(get_database)):
    """Re-analyze all articles that have failed AI analysis."""
    try:
        # Find articles with failed analysis
        cursor = db.articles.find({
            "$or": [
                {"ai_analysis.summary": "Analysis failed for this article."},
                {"ai_analysis": None},
                {"processed": False}
            ]
        })
        articles = await cursor.to_list(length=100)
        
        reprocessed = 0
        for article in articles:
            ai_result = await ai_service.analyze_article(
                article.get("title", ""),
                article.get("description", "") or "",
                article.get("content", "") or ""
            )
            
            # Only update if analysis actually succeeded
            if ai_result.summary != "Analysis failed for this article.":
                await db.articles.update_one(
                    {"_id": article["_id"]},
                    {"$set": {
                        "ai_analysis": ai_result.model_dump(),
                        "processed": True
                    }}
                )
                reprocessed += 1
        
        return {"status": "success", "reprocessed": reprocessed, "total_attempted": len(articles)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/clear")
async def clear_articles(db = Depends(get_database)):
    """Delete all articles so you can start fresh."""
    result = await db.articles.delete_many({})
    return {"status": "success", "deleted": result.deleted_count}
