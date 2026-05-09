# AI-Powered News Intelligence Platform

A full-stack platform that fetches real-time news, performs AI analysis (summary, sentiment, insights), and visualizes data on a modern dashboard.

## Tech Stack
- **Frontend**: React, Vite, TypeScript, Tailwind CSS, shadcn/ui, Recharts.
- **Backend**: FastAPI, MongoDB (Motor), Azure OpenAI.
- **DevOps**: Docker, Docker Compose.

## Features
- 📰 **Real-time News**: Fetches from NewsData.io with async processing.
- 🤖 **AI Intelligence**: Azure OpenAI generates summaries, sentiment, and key insights.
- 📊 **Analytics Dashboard**: Visualizes sentiment trends and category distributions.
- 🔍 **Search & Filter**: Find intelligence based on keywords, sentiment, or category.
- 🌓 **Dark Mode**: Premium glassmorphism design with dark/light support.

## Prerequisites
- Docker & Docker Compose
- API Keys:
  - [NewsData.io API Key](https://newsdata.io/)
  - [Azure OpenAI Service](https://azure.microsoft.com/en-us/products/ai-services/openai-service) (Endpoint, Key, Deployment Name)

## Setup Instructions

### 1. Environment Configuration
Create a `.env` file in the root directory (or in `backend/` and `frontend/` if running locally) based on the provided `.env.example` files.

**Backend `.env`:**
```env
NEWSDATA_API_KEY=your_key
AZURE_OPENAI_API_KEY=your_key
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com/
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-35-turbo
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=news_intelligence
```

### 2. Running with Docker (Recommended)
```bash
docker-compose up --build
```
- Frontend: `http://localhost`
- Backend API: `http://localhost:8000`
- API Docs: `http://localhost:8000/docs`

### 3. Running Locally

**Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
python app/main.py
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## API Endpoints
- `GET /api/articles`: Fetch processed articles (with filters).
- `POST /api/articles/sync`: Trigger news fetching and AI analysis.
- `GET /api/articles/analytics`: Get sentiment and category statistics.
