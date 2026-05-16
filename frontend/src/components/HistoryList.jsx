import React from "react";
import { motion } from "framer-motion";
import { Clock, Trash2 } from "lucide-react";

export default function HistoryList({ items, onClear, onSelect }) {
  if (!items || items.length === 0) {
    return (
      <div className="glass p-8 text-center" data-testid="history-empty">
        <Clock className="w-8 h-8 text-slate-500 mx-auto mb-3" />
        <p className="font-serif text-xl text-white mb-1">Henüz analiz yok</p>
        <p className="text-slate-400 text-sm">
          İlk yemeğini analiz ettiğinde burada görünecek.
        </p>
      </div>
    );
  }

  return (
    <div className="glass p-5" data-testid="history-list">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="label-tag">Bugünün Geçmişi</p>
          <h3 className="font-serif text-xl text-white">Son Yemekler</h3>
        </div>
        <button
          onClick={onClear}
          className="btn-ghost px-3 py-2 rounded-full text-xs inline-flex items-center gap-1.5"
          data-testid="clear-history-btn"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Temizle
        </button>
      </div>

      <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
        {items.map((item, idx) => (
          <motion.button
            key={item.id || idx}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.04 }}
            onClick={() => onSelect && onSelect(item)}
            className="w-full text-left flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-white/15 transition-all"
            data-testid={`history-item-${idx}`}
          >
            {item.thumbnail ? (
              <img
                src={item.thumbnail}
                alt={item.food_name}
                className="w-14 h-14 rounded-lg object-cover border border-white/10"
              />
            ) : (
              <div className="w-14 h-14 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-500 font-serif">
                {item.food_name?.[0] || "?"}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{item.food_name}</p>
              <p className="text-slate-400 text-xs font-mono">
                {new Date(item.created_at || item.savedAt).toLocaleTimeString("tr-TR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
                {" · "}
                {item.portions} porsiyon
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono text-gold text-base">{item.calories}</p>
              <p className="label-tag !text-[9px]">kcal</p>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
