import React from "react";
import { motion } from "framer-motion";
import { Utensils, CircleDot, Layers, Gauge, Flame } from "lucide-react";

const MACROS = [
  { key: "protein", label: "Protein", color: "#34D399", unit: "g" },
  { key: "carbs", label: "Karbonhidrat", color: "#FBBF24", unit: "g" },
  { key: "fat", label: "Yağ", color: "#FB7185", unit: "g" },
  { key: "fiber", label: "Lif", color: "#A78BFA", unit: "g" },
];

export default function AnalysisResultCard({ result, onSave }) {
  if (!result) return null;
  const totalMacroGrams = (result.protein || 0) + (result.carbs || 0) + (result.fat || 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass-strong p-6 sm:p-8"
      data-testid="analysis-result"
    >
      <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
        <div>
          <p className="label-tag mb-2">Analiz Sonucu</p>
          <h2 className="font-serif text-3xl sm:text-4xl text-white" data-testid="food-name">
            {result.food_name}
          </h2>
          {result.description && (
            <p className="text-slate-400 mt-3 max-w-2xl leading-relaxed">{result.description}</p>
          )}
        </div>
        <div className="text-right">
          <p className="label-tag mb-1">Güven</p>
          <p className="font-mono text-gold text-xl" data-testid="confidence">
            %{result.confidence}
          </p>
        </div>
      </div>

      {/* Calorie hero */}
      <div className="rounded-2xl bg-gradient-to-br from-yellow-500/10 to-transparent border border-yellow-500/20 p-6 mb-6 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-yellow-500/15 flex items-center justify-center">
            <Flame className="w-7 h-7 text-gold" strokeWidth={1.5} />
          </div>
          <div>
            <p className="label-tag">Toplam Kalori</p>
            <p className="font-mono text-4xl sm:text-5xl tracking-tight text-white" data-testid="calories">
              {result.calories} <span className="text-lg text-slate-400">kcal</span>
            </p>
          </div>
        </div>
        <div className="flex gap-6 text-right">
          <div>
            <p className="label-tag">Porsiyon</p>
            <p className="font-mono text-xl text-white" data-testid="portions">{result.portions}</p>
          </div>
          <div>
            <p className="label-tag">Doluluk</p>
            <p className="font-mono text-xl text-white" data-testid="fullness">%{result.fullness_percentage}</p>
          </div>
        </div>
      </div>

      {/* Plate & meta */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <MetaTile icon={<Utensils className="w-4 h-4" />} label="Tabak" value={result.plate_type} />
        <MetaTile icon={<Layers className="w-4 h-4" />} label="Porsiyon" value={`${result.portions} adet`} />
        <MetaTile icon={<Gauge className="w-4 h-4" />} label="Doluluk" value={`%${result.fullness_percentage}`} />
      </div>

      {/* Macros */}
      <div>
        <p className="label-tag mb-3">Besin Değerleri</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {MACROS.map((m) => {
            const v = result[m.key] || 0;
            const pct = totalMacroGrams > 0 ? Math.round((v / totalMacroGrams) * 100) : 0;
            return (
              <div
                key={m.key}
                className="rounded-xl p-4 border"
                style={{
                  background: `linear-gradient(180deg, ${m.color}15 0%, transparent 100%)`,
                  borderColor: `${m.color}30`,
                }}
                data-testid={`macro-${m.key}`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <CircleDot className="w-3 h-3" style={{ color: m.color }} />
                  <p className="text-xs font-mono uppercase tracking-wider" style={{ color: m.color }}>
                    {m.label}
                  </p>
                </div>
                <p className="font-mono text-2xl text-white">
                  {v.toFixed(1)}
                  <span className="text-sm text-slate-400 ml-1">{m.unit}</span>
                </p>
                <div className="h-1 mt-3 rounded-full bg-white/5 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${pct}%`, backgroundColor: m.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Vitamins */}
      {Array.isArray(result.vitamins) && result.vitamins.length > 0 && (
        <div className="mt-6">
          <p className="label-tag mb-3">Başlıca Vitaminler</p>
          <div className="flex flex-wrap gap-2" data-testid="vitamins">
            {result.vitamins.map((v, i) => (
              <span
                key={i}
                className="px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider bg-white/5 border border-white/10 text-slate-200"
              >
                {v}
              </span>
            ))}
          </div>
        </div>
      )}

      {onSave && (
        <div className="mt-8 flex justify-end">
          <button
            onClick={onSave}
            className="btn-primary px-6 py-3 rounded-full"
            data-testid="save-to-history-btn"
          >
            Günlük Kayıtlara Ekle
          </button>
        </div>
      )}
    </motion.div>
  );
}

function MetaTile({ icon, label, value }) {
  return (
    <div className="glass p-4">
      <div className="flex items-center gap-2 text-slate-400 mb-1">
        {icon}
        <p className="label-tag">{label}</p>
      </div>
      <p className="text-white text-base font-medium truncate">{value}</p>
    </div>
  );
}
