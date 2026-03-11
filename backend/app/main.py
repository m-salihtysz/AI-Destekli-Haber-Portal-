from fastapi import FastAPI, Query, Body
from fastapi.middleware.cors import CORSMiddleware
from app.controllers.news_controller import NewsController
from app.controllers.ai_controller import AIController
from app.models.news import NewsListResponse, AIAnalysis
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Modern Haber Sitesi API - V3")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/ai/analyze", response_model=AIAnalysis)
async def analyze_news_ai(title: str = Body(..., embed=True), content: str = Body(..., embed=True)):
    """
    Haber içeriğini AI ile özetler ve duygu analizi yapar.
    """
    analysis = await AIController.analyze_news(title, content)
    return analysis

@app.get("/api/news", response_model=NewsListResponse)
async def get_news(
    category: str = Query("general", description="Haber kategorisi"),
    page: int = Query(1, description="Sayfa numarası")
):
    """
    Kategori ve sayfa bazlı haberleri getiren endpoint.
    """
    news_data = await NewsController.get_news_by_category(category, page)
    return NewsListResponse(
        success=True,
        data=news_data,
        category=category
    )

@app.get("/")
async def root():
    return {"message": "Haber API Aktif!", "endpoints": ["/api/news?category=general"]}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
