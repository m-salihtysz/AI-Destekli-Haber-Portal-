# Haber Portalı

AI destekli haber portalı. React + FastAPI ile geliştirilmiştir. Haberler CollectAPI üzerinden alınır, özetler Google Gemini AI ile otomatik oluşturulur.

![Ana Sayfa](assets/preview-home.png)

## ✨ Özellikler

- **Canlı Haber Akışı** – Gündem, Savaş/Siyaset, Teknoloji ve Spor kategorileri
- **AI Destekli Özet** – Her haber kartında Gemini ile otomatik özet ve duygu analizi
- **Responsive tasarım** – Mobil ve masaüstü uyumlu
- **Karanlık tema** – Göz yormayan modern arayüz
- **Carousel** – Öne çıkan haberler için kaydırmalı alan

## 📸 Ön İzleme

### Ana Sayfa
![Ana Sayfa](assets/preview-home.png)

### Haber Kartları & AI Analiz
![Haber Kartları - AI Analiz](assets/preview-cards.png)

## 🛠️ Teknolojiler

| Katman | Teknoloji |
|--------|-----------|
| Frontend | React 19, Vite 7, Tailwind CSS 4, Lucide Icons |
| Backend | FastAPI, Python 3.10+ |
| AI | Google Gemini (gemini-2.0-flash) |
| Haber API | CollectAPI |

## 📋 Gereksinimler

- Python 3.10+
- Node.js 18+
- CollectAPI anahtarı
- Google Gemini API anahtarı (opsiyonel – olmadan mock özet kullanılır)

## 🚀 Kurulum

### 1. Projeyi klonla

```bash
git clone https://github.com/m-salihtysz/AI-Destekli-Haber-Portal-.git
cd AI-Destekli-Haber-Portal-
```

### 2. Backend kurulumu

```bash
# Sanal ortam oluştur
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate

# Bağımlılıkları yükle
cd backend
pip install -r requirements.txt

# Ortam değişkenlerini ayarla
cp .env.example .env
# .env dosyasını düzenleyip API anahtarlarını ekle
```

### 3. Frontend kurulumu

```bash
cd ../frontend
npm install
```

## ▶️ Çalıştırma

**Terminal 1 – Backend:**
```bash
cd backend
source ../.venv/bin/activate
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

**Terminal 2 – Frontend:**
```bash
cd frontend
npm run dev
```

- **Frontend:** http://localhost:5173  
- **Backend API:** http://localhost:8000  
- **API Dokümantasyonu:** http://localhost:8000/docs  

## ⚙️ Ortam Değişkenleri

| Değişken | Açıklama | Zorunlu |
|----------|----------|---------|
| `COLLECT_API_KEY` | CollectAPI haber API anahtarı | Evet (gerçek haberler için) |
| `GEMINI_API_KEY` | Google Gemini API anahtarı | Hayır (olmadan mock özet kullanılır) |

## 📁 Proje Yapısı

```
AI-Destekli-Haber-Portal-/
├── backend/
│   ├── app/
│   │   ├── controllers/   # AI & Haber controller'ları
│   │   ├── models/        # Pydantic modelleri
│   │   └── main.py
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   └── App.jsx
│   ├── index.html
│   └── package.json
├── assets/                # README önizleme görselleri
└── README.md
```

