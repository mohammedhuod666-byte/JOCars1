'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  Eye,
  Heart,
  Clock,
  Pencil,
  Loader2,
  Sparkles,
} from 'lucide-react';

interface InventoryItem {
  id: string;
  title: string;
  price: number;
  avgMarketPrice: number;
  priceDiffPct: number;
  daysOnLot: number;
  views: number;
  favoritesCount: number;
  bookingsCount: number;
  status: 'HOT' | 'BALANCED' | 'STALE';
  suggestedPrice: number;
}

export function InventoryHealthOptimizer({ dealerCars }: { dealerCars: any[] }) {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dealers/intelligence')
      .then((r) => r.json())
      .then((res) => {
        if (res?.success && res.data?.inventoryHealth) {
          setItems(res.data.inventoryHealth);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [dealerCars.length]);

  const hotCount = items.filter((i) => i.status === 'HOT').length;
  const staleCount = items.filter((i) => i.status === 'STALE').length;
  const avgDays = items.length
    ? Math.round(items.reduce((acc, i) => acc + i.daysOnLot, 0) / items.length)
    : 0;

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-sky-500/15 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0 shadow">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-white text-sm">مُحلّل صحة المخزون والتسعير الذكي</h3>
            <p className="text-[11px] text-slate-400">
              يحلل سيارات معرضك الخاصة مقارنة بمتوسط السوق المجهول دون المساس بخصوصية أي مستخدم
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 self-start sm:self-auto">
          {items.length} سيارة قيد التحليل
        </span>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <div className="p-3.5 rounded-2xl bg-[#0e1013] border border-white/[0.08]">
          <p className="text-[11px] text-slate-400 font-bold">سيارات مطلوبة (HOT)</p>
          <p className="text-xl sm:text-2xl font-black text-emerald-400 mt-1">{hotCount}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-[#0e1013] border border-white/[0.08]">
          <p className="text-[11px] text-slate-400 font-bold">تحتاج مراجعة سعر</p>
          <p className="text-xl sm:text-2xl font-black text-amber-400 mt-1">{staleCount}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-[#0e1013] border border-white/[0.08]">
          <p className="text-[11px] text-slate-400 font-bold">متوسط بقاء المعرض</p>
          <p className="text-xl sm:text-2xl font-black text-white mt-1">{avgDays} يوم</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
        </div>
      ) : items.length === 0 ? (
        <div className="p-8 text-center rounded-2xl bg-[#0e1013] border border-white/[0.08] space-y-2">
          <Sparkles className="w-8 h-8 text-[#ffc640] mx-auto" />
          <p className="text-sm font-bold text-white">لا توجد سيارات نشطة في معرضك حالياً</p>
          <p className="text-xs text-slate-400">أضف سياراتك ليبدأ النظام بتحليل أدائها واقتراح أفضل سعر بيع تلقائياً.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-[#0e1013] border border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-black text-white text-sm truncate">{item.title}</h4>
                  {item.status === 'HOT' && (
                    <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-black flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" /> أداء ممتاز
                    </span>
                  )}
                  {item.status === 'BALANCED' && (
                    <span className="px-2 py-0.5 rounded-lg bg-sky-500/15 border border-sky-500/30 text-sky-300 text-[10px] font-black flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> سعر متوازن
                    </span>
                  )}
                  {item.status === 'STALE' && (
                    <span className="px-2 py-0.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-black flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> بطء دوران / سعر مرتفع
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-amber-400" /> {item.daysOnLot} يوم</span>
                  <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5 text-sky-400" /> {item.views} مشاهدة</span>
                  <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5 text-rose-400" /> {item.favoritesCount} حفظ</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-white/[0.06]">
                <div className="text-right">
                  <p className="text-[11px] text-slate-400">سعرك: <strong className="text-white">{item.price.toLocaleString()} د.أ</strong></p>
                  <p className="text-[11px] text-slate-400">
                    متوسط السوق: <strong className="text-[#ffc640]">{item.avgMarketPrice.toLocaleString()} د.أ</strong>
                    {item.priceDiffPct !== 0 && (
                      <span className={`mr-1 font-bold ${item.priceDiffPct > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                        ({item.priceDiffPct > 0 ? `+${item.priceDiffPct}%` : `${item.priceDiffPct}%`})
                      </span>
                    )}
                  </p>
                </div>

                <Link
                  href={`/cars/${item.id}/edit`}
                  className="h-9 px-3.5 rounded-xl bg-white/[0.06] hover:bg-[#ffc640] text-slate-200 hover:text-[#0e1013] border border-white/10 text-xs font-black flex items-center gap-1.5 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{item.suggestedPrice < item.price ? `تعديل إلى ${item.suggestedPrice.toLocaleString()}` : 'تحديث السعر'}</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
