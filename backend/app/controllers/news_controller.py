import os
import httpx
import asyncio
from typing import List, Dict, Any
from app.models.news import NewsModel

# Örnek kategori isimleri: general, technology, sports
COLLECT_API_NEWS_URL = "https://api.collectapi.com/news/getNews"

class NewsController:
    @staticmethod
    async def get_news_by_category(category: str = "general", page: int = 1) -> List[NewsModel]:
        api_key = os.getenv("COLLECT_API_KEY", "YOUR_API_KEY_HERE")
        
        # Eğer anahtar girilmemişse veya demo anahtarıysa mock verileri kullan
        if api_key in ["YOUR_API_KEY_HERE", "senin_collect_api_keyin_buraya"]:
            return NewsController._get_paginated_mock_news(category, page)

        # CollectAPI Haber API'sinin tanıdığı etiketlere eşleme yapıyoruz
        # Geçerli etiketler genelde: general, sport, technology, economy, health
        tag_mapping = {
            "general": "general",
            "technology": "technology",
            "sports": "sport",
            "world": "general" # Siyaset için general veya news kullanılır
        }
        
        target_tag = tag_mapping.get(category, "general")
        
        headers = {
            "content-type": "application/json",
            "authorization": f"apikey {api_key}"
        }

        # CollectAPI Haber API'si için gerekli parametreler
        params = {
            "tag": target_tag,
            "country": "tr",
            "language": "tr"
        }

        async with httpx.AsyncClient() as client:
            max_retries = 2
            for attempt in range(max_retries + 1):
                try:
                    # API'ye istek gönderiyoruz
                    response = await client.get(COLLECT_API_NEWS_URL, headers=headers, params=params, timeout=15.0)
                    
                    if response.status_code == 200:
                        api_data = response.json()
                        print(f"DEBUG: API Success, results count: {len(api_data.get('result', []))}")
                        
                        if api_data.get("success") and api_data.get("result"):
                            return [
                                NewsModel(
                                    title=item.get("name") or item.get("title") or "Başlıksız",
                                    content=item.get("description", ""),
                                    description=item.get("description", ""),
                                    url=item.get("url", "#"),
                                    image_url=item.get("image", ""),
                                    source=item.get("source", "Kaynak"),
                                    category=category
                                )
                                for item in api_data.get("result", [])
                            ]
                    
                    # Eğer 429 (Rate Limit) ise ve deneme hakkımız varsa bekle ve tekrar dene
                    if response.status_code == 429 and attempt < max_retries:
                        wait_time = 1.5 # 1 saniye bekleme uyarısı genelde 1 saniyedir
                        print(f"DEBUG: API Rate Limit hit (429). Retrying in {wait_time}s... (Attempt {attempt+1}/{max_retries})")
                        await asyncio.sleep(wait_time)
                        continue

                    # API başarısızsa (Örn: Abonelik yok - 500 veya Limit doldu - 429)
                    print(f"DEBUG: API Error. Status: {response.status_code}, Response: {response.text}")
                    break # Döngüden çık ve mock veriye düş

                except Exception as e:
                    print(f"DEBUG: Connection Hatası (Deneme {attempt+1}): {e}")
                    if attempt < max_retries:
                        await asyncio.sleep(1)
                        continue
                    break
            
            return NewsController._get_paginated_mock_news(category, page)

    @staticmethod
    def _get_paginated_mock_news(category: str, page: int) -> List[NewsModel]:
        """Büyük bir haber havuzundan sayfa numarasına göre haber döner."""
        items_per_page = 4
        
        # Çoklu haber havuzu (Her kategori için 12+ haber)
        big_mocks = {
            "general": [
                {"title": f"Gündem Haberi {i}", "content": f"Detaylı içerik metni {i}...", "source": "HaberTürk"} for i in range(1, 21)
            ],
            "technology": [
                {"title": f"Teknoloji Gelişmesi {i}", "content": f"Yapay zeka ve gelecek {i}...", "source": "Webrazzi"} for i in range(1, 21)
            ],
            "sports": [
                {"title": f"Spor Dünyasından Son Dakika {i}", "content": f"Maç sonuçları ve transferler {i}...", "source": "BeIn Sports"} for i in range(1, 21)
            ],
            "world": [
                {"title": f"Siyaset & Dünya Gündemi {i}", "content": f"Uluslararası ilişkiler analizi {i}...", "source": "BBC News"} for i in range(1, 21)
            ]
        }
        
        pool = big_mocks.get(category, big_mocks["general"])
        
        # Basit sayfalama mantığı: Havuzdan sadece ilgili sayfanın dilimini al
        start = (page - 1) * items_per_page
        end = start + items_per_page
        
        results = pool[start:end]
        
        return [
            NewsModel(
                title=item["title"],
                content=item["content"],
                description=item["content"],
                url=f"https://www.google.com/search?q={item['title'].replace(' ', '+')}",
                image_url=f"https://picsum.photos/seed/{category}{page}{i}/800/450",
                source=item["source"],
                category=category
            )
            for i, item in enumerate(results)
        ]
