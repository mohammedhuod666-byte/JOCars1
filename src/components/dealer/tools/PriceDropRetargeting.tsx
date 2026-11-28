'use client';

import React, { useEffect, useState } from 'react';
import {
  TrendingDown,
  BellRing,
  Send,
  Eye,
  Heart,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

interface Props {
  dealerCars: any[];
  dealerName?: string;
  onShowToast: (msg: string) => void;
}

export function PriceDropRetargeting({
  dealerCars,
  dealerName = 'معرض السيارات',
  onShowToast,
}: Props) {
  const [selectedCarId, setSelectedCarId] = useState<string>(dealerCars[0]?.id || '');
  const [discountAmount, setDiscountAmount] = useState<number>(500);
  const [isCampaignLaunched, setIsCampaignLaunched] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);
  const [realStats, setRealStats] = useState<Record<string, { views: number; favoritesCount: number }>>({});

  useEffect(() => {
    fetch('/api/dealers/intelligence')
      .then((r) => r.json())
      .then((res) => {
        if (res?.success && res.data?.inventoryHealth) {
          const map: Record<string, { views: number; favoritesCount: number }> = {};
          for (const item of res.data.inventoryHealth) {
            map[item.id] = { views: item.views || 0, favoritesCount: item.favoritesCount || 0 };
          }
          setRealStats(map);
        }
      })
      .catch(() => {});
  }, [dealerCars.length]);

  useEffect(() => {
    if (!selectedCarId && dealerCars[0]?.id) {
      setSelectedCarId(dealerCars[0].id);
    }
  }, [dealerCars, selectedCarId]);

  const selectedCar = dealerCars.find((c) => c.id === selectedCarId) || dealerCars[0];
  const oldPrice = selectedCar?.price || 0;
  const newPrice = Math.max(500, oldPrice - discountAmount);

  const favoritedCount = selectedCar ? (realStats[selectedCar.id]?.favoritesCount ?? 0) : 0;
  const viewedCount = selectedCar ? (realStats[selectedCar.id]?.views ?? selectedCar.views ?? 0) : 0;

  const handleApplyDiscount = async () => {
    if (!selectedCar) return;
    setIsLaunching(true);
    try {
      const res = await fetch(`/api/cars/${selectedCar.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ price: newPrice }),
      });
      const data = await res.json();
      if (data?.success) {
        setIsCampaignLaunched(true);
        onShowToast(`تم تخفيض سعر الإعلان فعلياً إلى ${newPrice.toLocaleString()} د.أ!`);
      } else {
        onShowToast(data?.error || 'تعذر تحديث السعر');
      }
    } catch {
      onShowToast('حدث خطأ أثناء تحديث السعر');
    } finally {
      setIsLaunching(false);
    }
  };

  if (dealerCars.length === 0) {
    return (
      <div className="p-8 text-center rounded-2xl bg-[#0e1013] border border-white/[0.08] text-xs text-slate-400">
        لا توجد سيارات في معرضك لتخفيض سعرها.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-500/15 via-orange-500/10 to-amber-500/15 border border-rose-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shadow shrink-0">
            <TrendingDown className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-white text-sm">تخفيض السعر الحقيقي لإعلانات المعرض</h3>
            <p className="text-[11px] text-slate-400">
              يعرض المشاهدات والحفظ الحقيقي للسيارة ويتيح لك تطبيق التخفيض مباشرة على الإعلان الفعلي
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 p-5 rounded-2xl bg-[#0e1013] border border-white/[0.08] space-y-4">
          <div>
            <label className="text-[11px] font-bold text-slate-400 block mb-1">اختر السيارة لتخفيض سعرها</label>
            <select
              value={selectedCarId}
              onChange={(e) => {
                setSelectedCarId(e.target.value);
                setIsCampaignLaunched(false);
              }}
              className="w-full text-xs p-2.5 rounded-xl bg-[#14181f] border border-white/10 text-white font-bold"
            >
              {dealerCars.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.brand?.nameAr} {c.model?.nameAr} ({c.year}) — السعر الحالي: {c.price?.toLocaleString()} د.أ
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-400 font-bold">قيمة التخفيض (د.أ)</span>
              <span className="font-mono font-black text-rose-400">-{discountAmount.toLocaleString()} د.أ</span>
            </div>
            <input
              type="range"
              min="100"
              max={Math.max(500, Math.round(oldPrice * 0.25))}
              step="100"
              value={discountAmount}
              onChange={(e) => {
                setDiscountAmount(Number(e.target.value));
                setIsCampaignLaunched(false);
              }}
              className="w-full accent-rose-500"
            />
          </div>

          <div className="p-3.5 rounded-xl bg-[#14181f] border border-white/10 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">السعر الحالي:</span>
              <span className="font-mono text-slate-400 line-through">{oldPrice.toLocaleString()} د.أ</span>
            </div>
            <div className="flex justify-between font-black">
              <span className="text-white">السعر الجديد:</span>
              <span className="font-mono text-emerald-400 text-base">{newPrice.toLocaleString()} د.أ</span>
            </div>
            <div className="flex justify-between text-[11px] text-rose-400 font-bold pt-1 border-t border-white/[0.06]">
              <span>نسبة الخصم:</span>
              <span>{oldPrice > 0 ? ((discountAmount / oldPrice) * 100).toFixed(1) : '0'}%</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleApplyDiscount}
            disabled={isLaunching}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-600 to-orange-600 hover:from-rose-500 hover:to-orange-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg transition-all disabled:opacity-60 cursor-pointer"
          >
            {isLaunching ? (
              <span className="flex items-center gap-1.5"><Sparkles className="w-4 h-4 animate-spin" /> جاري تحديث السعر...</span>
            ) : isCampaignLaunched ? (
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" /> تم تحديث السعر إلى {newPrice.toLocaleString()} د.أ</span>
            ) : (
              <span className="flex items-center gap-1.5"><Send className="w-4 h-4" /> تطبيق التخفيض على الإعلان الآن</span>
            )}
          </button>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="p-4 rounded-2xl bg-[#0e1013] border border-white/[0.08]">
              <Heart className="w-5 h-5 text-rose-500 mx-auto mb-1" />
              <div className="text-2xl font-black font-mono text-white">{favoritedCount}</div>
              <span className="text-[11px] text-slate-400 block">حفظ فعلي بالمفضلة</span>
            </div>

            <div className="p-4 rounded-2xl bg-[#0e1013] border border-white/[0.08]">
              <Eye className="w-5 h-5 text-sky-400 mx-auto mb-1" />
              <div className="text-2xl font-black font-mono text-white">{viewedCount}</div>
              <span className="text-[11px] text-slate-400 block">مشاهدة فعلية للإعلان</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#0e1013] border border-white/[0.08] space-y-2">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <BellRing className="w-4 h-4 text-rose-400" />
              <span>معاينة نص الإعلان بعد التخفيض</span>
            </span>
            <div className="p-3.5 rounded-xl bg-[#14181f] border border-white/10 text-xs text-slate-300 leading-relaxed">
              تخفيض سعر {selectedCar?.brand?.nameAr} {selectedCar?.model?.nameAr} {selectedCar?.year} لدى {dealerName}: السعر الجديد <strong className="text-emerald-400">{newPrice.toLocaleString()} د.أ</strong> بدلاً من {oldPrice.toLocaleString()} د.أ.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
