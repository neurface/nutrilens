import React from "react";
import { motion } from "framer-motion";
import { Sparkles, ScanLine, ChartPie } from "lucide-react";

export default function Hero() {
  return (
    <div className="relative pt-24 sm:pt-32 pb-12 sm:pb-16 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/10 mb-8">
            <Sparkles className="w-3.5 h-3.5 text-gold" />
            <span className="label-tag !text-[10px] !text-slate-300">
              Gemini 3 Pro ile çalışır
            </span>
          </div>

          <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl text-white leading-[1.05] tracking-tight">
            Tabağındaki <span className="text-gold italic">sırrı</span>
            <br />
            saniyeler içinde çöz
          </h1>

          <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto mt-6 leading-relaxed">
            Yemeğinin fotoğrafını yükle. Yapay zeka tabak türünü, doluluğunu, porsiyon
            sayısını ve kalori-protein dahil tüm besin değerlerini hesaplasın.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 mt-10 text-sm text-slate-400">
            <Pill icon={<ScanLine className="w-3.5 h-3.5 text-gold" />}>Görsel Analiz</Pill>
            <Pill icon={<ChartPie className="w-3.5 h-3.5 text-emerald-400" />}>Detaylı Makrolar</Pill>
            <Pill icon={<Sparkles className="w-3.5 h-3.5 text-rose-400" />}>Anonim Kullanım</Pill>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function Pill({ icon, children }) {
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/8">
      {icon}
      <span className="font-mono text-xs tracking-wider">{children}</span>
    </div>
  );
}
