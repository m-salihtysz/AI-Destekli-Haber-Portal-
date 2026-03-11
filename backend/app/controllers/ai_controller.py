import os
import json
import re
import asyncio
from google import genai
from app.models.news import AIAnalysis

class AIController:
    # Basit bir bellek içi önbellek
    _cache = {}
    # Hata durumunda bekleme süresi (Circuit Breaker)
    _last_429_time = 0
    _cooldown_period = 30 # saniye

    @staticmethod
    async def analyze_news(title: str, content: str) -> AIAnalysis:
        import time
        
        # Önbellek anahtarı olarak başlığı kullanıyoruz
        cache_key = title.strip()
        if cache_key in AIController._cache:
            print(f"DEBUG: Cache hit for: {title[:30]}...")
            return AIController._cache[cache_key]

        # Eğer yakın zamanda 429 hatası aldıysak direkt fallback'e düş (API'yi yorma)
        current_time = time.time()
        if (current_time - AIController._last_429_time) < AIController._cooldown_period:
            print(f"DEBUG: AI API Cooldown active. {int(AIController._cooldown_period - (current_time - AIController._last_429_time))}s left.")
            return AIController._get_mock_analysis(title, content, is_quota_error=True)

        api_key = os.getenv("GEMINI_API_KEY", "YOUR_GEMINI_KEY_HERE")
        
        if not api_key or api_key == "YOUR_GEMINI_KEY_HERE":
            print("DEBUG: Gemini API key missing or default. Falling back to mock.")
            return AIController._get_mock_analysis(title, content)

        try:
            print(f"DEBUG: Starting AI Analysis for: {title[:50]}...")
            client = genai.Client(api_key=api_key)
            
            prompt = f"""
            Haber Başlığı: {title}
            Haber İçeriği: {content}

            Yukarıdaki haberi analiz et ve şu formatta bir JSON objesi döndür:
            {{
              "summary": ["madde 1", "madde 2", "madde 3"],
              "sentiment": "duygu",
              "emoji": "emoji"
            }}
            Özet maddeleri kısa, bilgilendirici ve etkileyici olsun. Sadece JSON döndür.
            """
            
            # Use async call with a bit more timeout protection if needed
            response = await client.aio.models.generate_content(
                model='gemini-2.0-flash',
                contents=prompt
            )
            
            if not response or not response.text:
                print("DEBUG: Empty response from Gemini")
                return AIController._get_mock_analysis(title, content)

            text = response.text
            print(f"DEBUG: AI Response received. Length: {len(text)}")
            
            # Extract JSON from potential markdown markers
            clean_text = text.replace("```json", "").replace("```", "").strip()
            # Bazen başında/sonunda ekstra metin olabiliyor
            match = re.search(r'\{.*\}', clean_text, re.DOTALL)
            
            if match:
                try:
                    data = json.loads(match.group())
                    raw_summary = data.get("summary", ["Özet mevcut değil."])
                    
                    # KRİTİK: React'in çökmesini engellemek için summary'nin sadece string olduğundan emin ol
                    summary_data = []
                    if isinstance(raw_summary, list):
                        for item in raw_summary:
                            if isinstance(item, dict):
                                # Eğer AI yanlışlıkla { "text": "..." } şeklinde obje döndürürse içindeki metni al
                                summary_data.append(str(item.get("text", item.get("content", str(item)))))
                            else:
                                summary_data.append(str(item))
                    else:
                        summary_data = [str(raw_summary)]
                    
                    # En az bir madde olduğundan emin ol
                    if not summary_data:
                        summary_data = ["Haber detayı analiz edildi."]
                    
                    analysis = AIAnalysis(
                        summary=summary_data,
                        sentiment=str(data.get("sentiment", "Nötr")),
                        emoji=str(data.get("emoji", "✨"))
                    )
                    
                    # Başarılı sonucu önbelleğe al
                    AIController._cache[cache_key] = analysis
                    print(f"DEBUG: AI Analysis successful and cached for: {title[:30]}")
                    return analysis
                except Exception as json_err:
                    print(f"DEBUG: JSON Process Error: {json_err}")
            
            print(f"DEBUG: Failed to parse AI response: {text[:100]}")
            return AIController._get_mock_analysis(title, content)

        except Exception as e:
            error_msg = str(e)
            print(f"DEBUG: AI Analiz hatası detail: {error_msg}")
            
            # Eğer 429 hatasıysa, cooldown süresini başlatalım
            if "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg:
                import time
                AIController._last_429_time = time.time()
                # API 38 saniye diyor, biz 45 saniye bekleme koyalım
                AIController._cooldown_period = 45 
                print(f"DEBUG: Rate limit hit. Cooldown started (45s).")
                return AIController._get_mock_analysis(title, content, is_quota_error=True)
                
            return AIController._get_mock_analysis(title, content)

    @staticmethod
    def _get_mock_analysis(title: str = "", content: str = "", is_quota_error: bool = False) -> AIAnalysis:
        # Başlığa ve içeriğe göre daha gerçekçi bir "sahte" özet üretelim
        safe_title = str(title or "Haber")
        safe_content = str(content or "")
        
        # İçerikten cümleleri ayıklayalım (basitçe nokta veya ünlem/soru ile)
        sentences = [s.strip() for s in re.split(r'[.!?]', safe_content) if len(s.strip()) > 15]
        
        if is_quota_error:
            # Kontenjan dolduğunda gösterilecek "akıllı" özet
            summary = []
            if len(sentences) >= 1:
                summary.append(sentences[0] + ".")
            if len(sentences) >= 2:
                summary.append(sentences[1] + ".")
            
            summary.append("Analiz sistemi şu an yoğunluk nedeniyle kısıtlı hizmet veriyor.")
            
            if len(summary) < 2:
                summary = [
                    f"{safe_title[:60]}... ile ilgili gelişmeler takip ediliyor.",
                    "Sistem yoğunluğu nedeniyle özet şu an oluşturulamadı.",
                    "Lütfen kısa süre sonra tekrar deneyiniz."
                ]
                
            return AIAnalysis(
                summary=summary,
                sentiment="Yoğun",
                emoji="⏳"
            )
            
        return AIAnalysis(
            summary=[
                f"'{safe_title[:50]}...' haberi şu an analiz edilemiyor.",
                "API kotası veya teknik bir bağlantı sorunu oluştu.",
                "Haberin orijinal kaynağını okumak için butonu kullanabilirsiniz."
            ],
            sentiment="Bilgi",
            emoji="ℹ️"
        )
