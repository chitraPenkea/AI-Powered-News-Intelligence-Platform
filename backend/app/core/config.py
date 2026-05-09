from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    PROJECT_NAME: str = "AI News Intelligence"
    
    # NewsData.io
    NEWSDATA_API_KEY: str
    
    # Azure OpenAI
    AZURE_OPENAI_API_KEY: str
    AZURE_OPENAI_ENDPOINT: str
    AZURE_OPENAI_DEPLOYMENT_NAME: str
    AZURE_OPENAI_API_VERSION: str = "2024-02-15-preview"
    
    # MongoDB
    MONGODB_URL: str
    DATABASE_NAME: str = "news_intelligence"
    
    # Application Settings
    PORT: int = 8000
    HOST: str = "0.0.0.0"
    
    model_config = {
        "env_file": ".env",
        "extra": "ignore"
    }

@lru_cache()
def get_settings():
    return Settings()
