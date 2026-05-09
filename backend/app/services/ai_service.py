import json
from openai import AsyncAzureOpenAI
from app.core.config import get_settings
from app.models.article import AIResult

settings = get_settings()

class AIService:
    def __init__(self):
        self.client = AsyncAzureOpenAI(
            api_key=settings.AZURE_OPENAI_API_KEY,
            api_version=settings.AZURE_OPENAI_API_VERSION,
            azure_endpoint=settings.AZURE_OPENAI_ENDPOINT
        )
        self.deployment_name = settings.AZURE_OPENAI_DEPLOYMENT_NAME

    async def analyze_article(self, title: str, description: str, content: str) -> AIResult:
        text_to_analyze = f"Title: {title}\nDescription: {description}\nContent: {content[:2000]}"
        
        prompt = f"""
        Analyze the following news article and provide:
        1. A 1-2 sentence summary.
        2. Sentiment (Positive, Negative, or Neutral).
        3. 3-5 key insights.

        Return the response ONLY in JSON format like this:
        {{
            "summary": "...",
            "sentiment": "...",
            "insights": ["...", "...", "..."]
        }}

        Article:
        {text_to_analyze}
        """

        try:
            response = await self.client.chat.completions.create(
                model=self.deployment_name,
                messages=[
                    {"role": "system", "content": "You are a professional news analyst."},
                    {"role": "user", "content": prompt}
                ],
                response_format={"type": "json_object"}
            )
            
            result_data = json.loads(response.choices[0].message.content)
            return AIResult(**result_data)
        except Exception as e:
            print(f"Error in AI analysis: {e}")
            return AIResult(
                summary="Analysis failed for this article.",
                sentiment="Neutral",
                insights=["Could not extract insights."]
            )

ai_service = AIService()
