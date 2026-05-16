import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Toaster, toast } from "sonner";
import { motion } from "framer-motion";
import Hero from "./components/Hero";
import UploadZone from "./components/UploadZone";
import AnalysisResultCard from "./components/AnalysisResultCard";
import DailyTotals from "./components/DailyTotals";
import HistoryList from "./components/HistoryList";
import "./App.css";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const HISTORY_KEY = "nutrilens.history.v1";

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHistory(items) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
  } catch {
    /* ignore */
  }
}

function App() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [lastThumb, setLastThumb] = useState(null);
  const [history, setHistory] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  const todaysItems = useMemo(() => {
    const tk = todayKey();
    return history.filter((h) => h.dayKey === tk);
  }, [history]);

  const totals = useMemo(() => {
    const acc = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
    for (const item of todaysItems) {
      acc.calories += Number(item.calories) || 0;
      acc.protein += Number(item.protein) || 0;
      acc.carbs += Number(item.carbs) || 0;
      acc.fat += Number(item.fat) || 0;
      acc.fiber += Number(item.fiber) || 0;
    }
    return acc;
  }, [todaysItems]);

  const handleAnalyze = async (dataUrl, mime) => {
    setIsAnalyzing(true);
    setResult(null);
    setLastThumb(dataUrl);
    try {
      const { data } = await axios.post(`${API}/analyze`, {
        image_base64: dataUrl,
        mime_type: mime,
      }, { timeout: 90000 });
      setResult(data);
      toast.success(`${data.food_name} başarıyla analiz edildi`);
      // Auto-save to today's history
      const item = {
        ...data,
        thumbnail: dataUrl,
        savedAt: new Date().toISOString(),
        dayKey: todayKey(),
      };
      const next = [item, ...loadHistory()].slice(0, 50);
      saveHistory(next);
      setHistory(next);
      setSavedIds((s) => new Set(s).add(data.id));
    } catch (err) {
      console.error(err);
      const msg = err?.response?.data?.detail || err?.message || "Analiz başarısız";
      toast.error(`Hata: ${msg}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleClearHistory = () => {
    saveHistory([]);
    setHistory([]);
    toast.success("Geçmiş temizlendi");
  };

  const handleSelectHistory = (item) => {
    setResult(item);
    setLastThumb(item.thumbnail || null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="relative min-h-screen text-white">
      <div className="app-bg" />
      <Toaster
        theme="dark"
        position="top-center"
        toastOptions={{
          style: {
            background: "rgba(10, 10, 10, 0.85)",
            backdropFilter: "blur(16px)",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "#F8FAFC",
          },
        }}
      />

      {/* Top nav */}
      <header className="fixed top-0 inset-x-0 z-50 backdrop-blur-md bg-black/30 border-b border-white/5">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gold flex items-center justify-center font-serif text-black text-lg font-bold">
              N
            </div>
            <span className="font-serif text-xl tracking-tight">
              Nutri<span className="text-gold">Lens</span>
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-6 text-sm text-slate-400">
            <a href="#analiz" className="hover:text-white transition-colors">Analiz</a>
            <a href="#ozet" className="hover:text-white transition-colors">Günlük Özet</a>
            <a href="#gecmis" className="hover:text-white transition-colors">Geçmiş</a>
          </div>
          <a
            href="#analiz"
            className="btn-primary text-sm px-4 py-2 rounded-full"
            data-testid="nav-cta"
          >
            Başla
          </a>
        </div>
      </header>

      <Hero />

      <main className="px-6 pb-24">
        <div className="max-w-6xl mx-auto space-y-12">
          {/* Upload + Result */}
          <section id="analiz" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7">
              <UploadZone onAnalyze={handleAnalyze} isAnalyzing={isAnalyzing} />
            </div>
            <div className="lg:col-span-5">
              {result ? (
                <AnalysisResultCard result={result} />
              ) : (
                <div className="glass p-8 h-full flex flex-col items-center justify-center text-center min-h-[360px]">
                  <p className="label-tag mb-3">Hazır</p>
                  <h3 className="font-serif text-2xl text-white mb-2">
                    Analiz sonucu burada görünecek
                  </h3>
                  <p className="text-slate-400 text-sm max-w-xs">
                    Bir fotoğraf yükle ve "Yemeği Analiz Et" düğmesine bas. Yapay zeka
                    tabağındaki her detayı ortaya çıkarsın.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Daily totals */}
          <section id="ozet">
            <div className="flex items-end justify-between mb-4 flex-wrap gap-2">
              <div>
                <p className="label-tag">Bugün</p>
                <h2 className="font-serif text-3xl text-white">Günlük Özet</h2>
              </div>
              <p className="text-slate-500 text-xs font-mono">
                {todaysItems.length} öğün kaydı
              </p>
            </div>
            <DailyTotals totals={totals} />
          </section>

          {/* History */}
          <section id="gecmis">
            <HistoryList
              items={todaysItems}
              onClear={handleClearHistory}
              onSelect={handleSelectHistory}
            />
          </section>
        </div>
      </main>

      <footer className="border-t border-white/5 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-500 text-xs font-mono">
          <p>© {new Date().getFullYear()} NutriLens · Gemini 3 Pro vision ile çalışır</p>
          <p>Anonim · Veriler yalnızca tarayıcında saklanır</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
