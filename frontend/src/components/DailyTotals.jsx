import React from "react";
import { motion } from "framer-motion";
import { Flame, Beef, Wheat, Droplet, Leaf } from "lucide-react";

const ITEMS = [
  { key: "calories", label: "Kalori", unit: "kcal", color: "#FFFFFF", icon: Flame, target: 2000 },
  { key: "protein", label: "Protein", unit: "g", color: "#34D399", icon: Beef, target: 75 },
  { key: "carbs", label: "Karbonhidrat", unit: "g", color: "#FBBF24", icon: Wheat, target: 275 },
  { key: "fat", label: "Yağ", unit: "g", color: "#FB7185", icon: Droplet, target: 70 },
  { key: "fiber", label: "Lif", unit: "g", color: "#A78BFA", icon: Leaf, target: 30 },
];

export default function DailyTotals({ totals }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3" data-testid="daily-totals">
      {ITEMS.map((item, idx) => {
        const value = Math.round((totals?.[item.key] || 0) * 10) / 10;
        const pct = Math.min(100, Math.round((value / item.target) * 100));
        const Icon = item.icon;
        return (
          <motion.div
            key={item.key}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.07 }}
            className="glass p-4 glass-hover"
          >
            <div className="flex items-center justify-between mb-3">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{ backgroundColor: `${item.color}15`, border: `1px solid ${item.color}30` }}
              >
                <Icon className="w-4 h-4" style={{ color: item.color }} strokeWidth={1.6} />
              </div>
              <span className="label-tag">{item.label}</span>
            </div>
            <p
              className="font-mono text-2xl sm:text-3xl tracking-tight"
              style={{ color: item.color === "#FFFFFF" ? "#F8FAFC" : item.color }}
              data-testid={`total-${item.key}`}
            >
              {value}
              <span className="text-xs text-slate-500 ml-1">{item.unit}</span>
            </p>
            <div className="h-1 mt-3 rounded-full bg-white/5 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${pct}%`, backgroundColor: item.color === "#FFFFFF" ? "#D4AF37" : item.color }}
              />
            </div>
            <p className="text-[10px] text-slate-500 font-mono mt-1">
              hedef {item.target}{item.unit}
            </p>
          </motion.div>
        );
      })}
    </div>
  );
}
