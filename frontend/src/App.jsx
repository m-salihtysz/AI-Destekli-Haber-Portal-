import { useState, useEffect } from 'react'
import {
  Newspaper, Globe, Cpu, Trophy,
  ExternalLink, Calendar, Info,
  Loader2, RefreshCcw, Sparkles,
  ChevronLeft, ChevronRight, BrainCircuit,
  TrendingUp, Clock, Shield
} from 'lucide-react'

const CATEGORIES = [
  { id: 'general', name: 'Gündem', icon: <Globe className="w-4 h-4" /> },
  { id: 'world', name: 'Savaş / Siyaset', icon: <Shield className="w-4 h-4" /> },
  { id: 'technology', name: 'Teknoloji', icon: <Cpu className="w-4 h-4" /> },
  { id: 'sports', name: 'Spor', icon: <Trophy className="w-4 h-4" /> },
]

function App() {
  const [news, setNews] = useState([])
  const [category, setCategory] = useState('general')
  const [loading, setLoading] = useState(true)
  const [moreLoading, setMoreLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    // Kategori değişince her şeyi sıfırla
    setNews([])
    setPage(1)
    setHasMore(true)
    fetchNews(category, 1, true)
  }, [category])

  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop + 50 >=
        document.documentElement.offsetHeight &&
        !moreLoading &&
        hasMore &&
        !loading
      ) {
        loadMore()
      }
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [moreLoading, hasMore, loading, page])

  const fetchNews = async (cat, p, isInitial = false) => {
    if (isInitial) setLoading(true)
    else setMoreLoading(true)

    setError(null)
    console.log(`DEBUG: Fetching news for ${cat}, page ${p}`);
    try {
      const response = await fetch(`http://localhost:8000/api/news?category=${cat}&page=${p}`)
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Haberler yüklenemedi (Satus: ${response.status})`);
      }
      const result = await response.json()

      if (!result.data || result.data.length === 0) {
        if (isInitial) {
          setNews([]);
          setHasMore(false);
        } else {
          setHasMore(false);
        }
      } else {
        setNews(prev => isInitial ? result.data : [...prev, ...result.data])
      }
    } catch (err) {
      console.error("DEBUG: fetchNews Error:", err);
      setError(err.message)
    } finally {
      setLoading(false)
      setMoreLoading(false)
    }
  }

  const loadMore = () => {
    const nextPage = page + 1
    setPage(nextPage)
    fetchNews(category, nextPage)
  }

  return (
    <div className="min-h-screen bg-[#050608] text-slate-100 selection:bg-indigo-500/30 font-sans pb-20 overflow-x-hidden">
      <nav className="sticky top-0 z-50 border-b border-white/5 bg-[#050608]/80 backdrop-blur-2xl">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:rotate-12 transition-transform duration-500">
              <Newspaper className="text-white w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black tracking-tighter bg-gradient-to-r from-white via-indigo-100 to-indigo-400 bg-clip-text text-transparent italic">
              MST HABER
            </h1>
          </div>
          <div className="hidden lg:flex bg-white/5 p-1 rounded-2xl border border-white/5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-500 ${category === cat.id
                  ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/40 translate-y-[-1px]'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
              >
                {cat.icon}
                {cat.name}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => fetchNews(category, 1, true)}
              className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 text-indigo-400 transition-all hover:rotate-180 duration-700"
            >
              <RefreshCcw className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      {!loading && news.length > 0 && (
        <section className="mt-8 mb-16 px-4">
          <Carousel news={news.slice(0, 3)} />
        </section>
      )}

      <main className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] mb-3">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
              </span>
              Canlı Akış
            </div>
            <h2 className="text-4xl sm:text-5xl font-black text-white tracking-tight">
              {CATEGORIES.find(c => c.id === category)?.name} <span className="text-slate-700">Manşetleri</span>
            </h2>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
            {Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : error ? (
          <div className="col-span-full bg-red-950/20 border border-red-500/20 p-20 rounded-[3rem] text-center backdrop-blur-md">
            <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <Info className="w-10 h-10 text-red-500" />
            </div>
            <h3 className="text-2xl font-black text-white mb-3">Haber İstasyonu Kapalı!</h3>
            <p className="text-slate-400 max-w-md mx-auto mb-10">{error}</p>
            <button
              onClick={() => fetchNews(category, 1, true)}
              className="px-10 py-4 bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-red-500 transition-all shadow-xl shadow-red-600/20 hover:scale-105 active:scale-95 text-xs"
            >
              Yeniden Dene
            </button>
          </div>
        ) : (
          <>
            {news.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
                {news.map((item, index) => (
                  <NewsCard key={`${category}-${index}`} item={item} />
                ))}
              </div>
            ) : (
              <div className="col-span-full py-20 text-center border border-white/5 rounded-[3rem] bg-white/[0.02]">
                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Globe className="w-8 h-8 text-slate-500" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Haber Bulunamadı</h3>
                <p className="text-slate-500 text-sm">Bu kategoride şu an gösterilecek haber yok.</p>
              </div>
            )}
            
            {moreLoading && (
              <div className="flex justify-center py-10">
                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
              </div>
            )}
            {!hasMore && news.length > 0 && (
              <div className="text-center py-20 text-slate-500 text-sm font-medium italic">
                Daha fazla haber bulunamadı. Tüm gündemi yakaladınız! 🏁
              </div>
            )}
          </>
        )}
      </main>

      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 hidden md:block">
        <div className="px-6 py-3 bg-[#0a0b0e]/90 backdrop-blur-2xl border border-white/10 rounded-full shadow-2xl flex items-center gap-8 whitespace-nowrap">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Server: Online</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-100">AI Analiz Aktif</span>
          </div>
          <div className="w-px h-4 bg-white/10" />
          <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">MST HABER</span>
        </div>
      </div>
    </div>
  )
}

function Carousel({ news }) {
  const [activeIndex, setActiveIndex] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % news.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [news.length])

  return (
    <div className="max-w-7xl mx-auto h-[500px] sm:h-[600px] relative rounded-[3rem] overflow-hidden group shadow-2xl shadow-indigo-900/10">
      {news.map((item, i) => (
        <div
          key={i}
          className={`absolute inset-0 transition-all duration-1000 ease-in-out ${i === activeIndex ? 'opacity-100 scale-100 translate-x-0' : 'opacity-0 scale-105 translate-x-20'}`}
        >
          <img src={item.image_url || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=1200'} className="w-full h-full object-cover" alt={item.title} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050608] via-[#050608]/20 to-transparent" />
          <div className="absolute bottom-12 sm:bottom-20 left-8 sm:left-16 max-w-3xl">
            <div className="flex items-center gap-4 mb-6">
              <span className="px-5 py-2 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-full shadow-xl">Öne Çıkan</span>
              <span className="text-white/60 text-xs font-bold border-l border-white/20 pl-4">{item.source}</span>
            </div>
            <h2 className="text-4xl sm:text-6xl font-black text-white leading-[1.1] mb-6 drop-shadow-2xl">{item.title}</h2>
            <a 
              href={item.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 px-8 py-4 bg-white text-[#050608] rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-indigo-400 hover:text-white transition-all transform hover:scale-105 active:scale-95"
            >
              Hemen Oku <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      ))}
      <div className="absolute bottom-10 right-10 flex gap-3">
        {news.map((_, i) => (
          <button key={i} onClick={() => setActiveIndex(i)} className={`w-12 h-1.5 rounded-full transition-all duration-500 ${i === activeIndex ? 'bg-indigo-500 w-20' : 'bg-white/20'}`} />
        ))}
      </div>
    </div>
  )
}

function SkeletonCard() {
  return (
    <div className="h-[550px] bg-white/[0.02] border border-white/5 rounded-[2.5rem] p-8 flex flex-col space-y-6">
      <div className="w-full h-56 bg-white/5 rounded-[2rem] animate-pulse" />
      <div className="w-1/3 h-4 bg-white/5 rounded-full animate-pulse" />
      <div className="space-y-3">
        <div className="w-full h-8 bg-white/5 rounded-xl animate-pulse" />
        <div className="w-4/5 h-8 bg-white/5 rounded-xl animate-pulse" />
      </div>
      <div className="w-full h-20 bg-white/5 rounded-2xl animate-pulse mt-4" />
      <div className="mt-auto pt-6 border-t border-white/5 flex justify-between">
        <div className="w-32 h-10 bg-white/5 rounded-xl animate-pulse" />
        <div className="w-10 h-10 bg-white/5 rounded-xl animate-pulse" />
      </div>
    </div>
  )
}

function NewsCard({ item }) {
  const [aiData, setAiData] = useState(null)
  const [isAiLoading, setIsAiLoading] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [aiError, setAiError] = useState(null)

  const handleAIAnalyze = async (e) => {
    e?.preventDefault()
    if (isAiLoading) return
    if (aiData) { setIsExpanded(!isExpanded); return }
    
    setIsAiLoading(true)
    setAiError(null)
    
    try {
      console.log("DEBUG: Starting AI Analyze request for:", item.title)
      const response = await fetch('http://localhost:8000/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          title: item.title || "Başlıksız Haber", 
          content: item.description || item.title || "İçerik yok" 
        })
      })
      
      const data = await response.json()
      console.log("DEBUG: AI Analyze result received:", data)
      
      if (!response.ok) {
        throw new Error(data.detail || `Hata: ${response.status}`)
      }
      
      if (data && typeof data === 'object' && Array.isArray(data.summary)) {
        setAiData(data)
        setIsExpanded(true)
      } else {
        throw new Error('Geçersiz AI veri formatı')
      }
    } catch (err) { 
      console.error("DEBUG: AI Analysis error:", err)
      setAiError(err.message)
      // Fallback data
      setAiData({
        summary: ["Haber özeti şu an hazırlanamadı.", "Lütfen daha sonra tekrar deneyiniz."],
        sentiment: "Hata",
        emoji: "⚠️"
      })
      setIsExpanded(true)
    } finally { 
      setIsAiLoading(false) 
    }
  }

  // Safe access helper
  const points = aiData?.summary || []

  return (
    <article className="group relative flex flex-col bg-white/[0.03] border border-white/5 rounded-[2.5rem] overflow-hidden hover:bg-white/[0.05] hover:border-indigo-500/30 transition-all duration-500 shadow-2xl shadow-black/20">
      <div className="relative h-64 overflow-hidden">
        <a href={item.url} target="_blank" rel="noopener noreferrer">
          <img 
            src={item.image_url || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=1200'} 
            alt={item.title} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
            onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=1200' }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f1014] via-transparent to-transparent opacity-60" />
        </a>
        <div className="absolute top-6 left-6 flex gap-2">
          <span className="px-3 py-1 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-lg">{item.source || 'Kaynak'}</span>
        </div>
      </div>
      <div className="flex-1 p-8 flex flex-col">
        <div className="flex items-center gap-3 text-slate-500 text-xs font-semibold mb-4 uppercase tracking-tighter">
          <Calendar className="w-3.5 h-3.5" />
          <span>Güncel</span>
        </div>
        <a href={item.url} target="_blank" rel="noopener noreferrer">
          <h3 className="text-xl font-bold text-white mb-4 line-clamp-2 leading-tight group-hover:text-indigo-300 transition-colors duration-300">{item.title}</h3>
        </a>
        <p className="text-slate-400 text-sm leading-relaxed line-clamp-2 mb-6 opacity-70">{item.description || "Haber detayları için tıklayınız..."}</p>
        
        <div className={`mb-6 transition-all duration-500 ease-in-out overflow-hidden ${isExpanded ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0 pointer-events-none'}`}>
          {aiData && (
            <div className="p-6 bg-gradient-to-br from-indigo-500/15 to-purple-500/5 border border-indigo-500/30 rounded-3xl relative overflow-hidden ring-1 ring-indigo-500/10">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-indigo-500/10 rounded-full blur-3xl animate-pulse" />
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2.5 text-indigo-300 text-[10px] font-black uppercase tracking-widest">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />
                  <BrainCircuit className="w-4 h-4" /> AI ANALİZ
                </div>
                <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10 backdrop-blur-sm">
                  <span className="text-[10px] font-bold text-indigo-200 uppercase tracking-tighter">{aiData.sentiment || 'Analiz'}</span> 
                  <span className="text-sm scale-110">{aiData.emoji || '✨'}</span>
                </div>
              </div>
              <ul className="space-y-4">
                {Array.isArray(points) && points.length > 0 ? (
                  points.map((point, i) => (
                    <li key={i} className="flex gap-3 text-[13px] text-indigo-50/90 leading-relaxed font-medium">
                      <span className="text-indigo-500 text-lg leading-none mt-0.5">•</span>
                      {typeof point === 'object' ? JSON.stringify(point) : String(point)}
                    </li>
                  ))
                ) : (
                  <li className="text-xs text-slate-400 italic">Özet detayları şu an hazırlanamadı.</li>
                )}
              </ul>
              {aiError && (
                <div className="mt-4 pt-4 border-t border-red-500/20 text-[10px] text-red-400 flex items-center gap-2">
                  <Info className="w-3 h-3" />
                  Sistem Notu: {aiError}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between">
          <button onClick={handleAIAnalyze} disabled={isAiLoading} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all duration-300 ${isExpanded ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-indigo-500/50'}`}>
            {isAiLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className={`w-3 h-3 ${isExpanded ? 'animate-pulse' : ''}`} />}
            {isAiLoading ? 'Analiz Ediliyor...' : isExpanded ? 'Özeti Kapat' : 'AI Özeti Çıkar'}
          </button>
          <a 
            href={item.url} 
            target="_blank" 
            rel="noopener noreferrer" 
            title="Haberi Oku"
            className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors group/link"
          >
            <span className="text-[10px] font-black uppercase tracking-widest opacity-0 group-hover/link:opacity-100 transition-opacity">Haberi Oku</span>
            <ExternalLink className="w-4 h-4 transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
          </a>
        </div>
      </div>
    </article>
  )
}

export default App
