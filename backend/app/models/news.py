from pydantic import BaseModel
from typing import Optional, List

# API'den dönecek (Veya bizim frontend'e göndereceğimiz) Haber Modeli
class NewsModel(BaseModel):
    id: Optional[str] = None
    title: str
    content: Optional[str] = ""
    description: Optional[str] = None
    url: str
    image_url: Optional[str] = None
    source: Optional[str] = "Bilinmiyor"
    category: str
    published_at: Optional[str] = None

class NewsListResponse(BaseModel):
    success: bool
    data: List[NewsModel]
    category: str

class AIAnalysis(BaseModel):
    summary: List[str]
    sentiment: str
    emoji: str
