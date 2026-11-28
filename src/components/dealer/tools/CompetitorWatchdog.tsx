'use client';

import React, { useEffect, useState } from 'react';
import {
  Compass,
  TrendingDown,
  TrendingUp,
  Clock,
  Loader2,
  Info,
} from 'lucide-react';

interface Props {
  dealerCars: any[];
  onShowToast: (msg: string) => void;
}

interface BenchmarkItem {
  id: string;
  title: string;
  price: number;
  avgMarketPrice: number;
  fairMarketValue: number | null;
  peerAvg: number | null;
  peerMin: number | null;
  peerMax: number | null;
  peerCount: number;
  daysOnLot: number;
}

export function CompetitorWatchdog({ dealerCars }: Props) {
  const [selectedCarId, setSelectedCarId] = useState<string>(dealerCars[0]?.id || '');
  const [benchmarks, setBenchmarks] = useState<BenchmarkItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dealers/intelligence')
      .then((r) => r.json())
      .then((res) => {
        if (res?.success && res.data?.inventoryHealth) {
          setBenchmarks(res.data.inventoryHealth);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [dealerCars.length]);

  useEffect(() => {
    if (!selectedCarId && dealerCars[0]?.id) {
      setSelectedCarId(dealerCars[0].id);
    }
  }, [dealerCars, selectedCarId]);

  const activeItem = benchmarks.find((b) => b.id === selectedCarId) || benchmarks[0];
  const fallbackCar = dealerCars.find((c) => c.id === selectedCarId) || dealerCars[0];

  const showroomCarPrice = activeItem?.price ?? fallbackCar?.price ?? 0;
  const referenceMarketPrice =
    activeItem?.fairMarketValue ||
    activeItem?.peerAvg ||
    (fallbackCar?.fairPriceEstimate ? Math.round(fallbackCar.fairPriceEstimate) : null);

  const delta = referenceMarketPrice ? showroomCarPrice - referenceMarketPrice : 0;
  const isCompetitive = delta <= 0;

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-emerald-500/15 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center shadow shrink-0">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-white text-sm">مؤشر مقارنة الأسعار الفعلي (Market Price Benchmark)</h3>
            <p className="text-[11px] text-slate-400">
              يقارن سعر سيارتك بالتقييم العادل الحقيقي ومتوسط الإعلانات المماثلة الفعلية في قاعدة بيانات المنصة
            </p>
          </div>
        </div>

        <span className="px-3 py-1 rounded-full text-xs font-black bg-amber-500/20 text-amber-300 border border-amber-500/30 self-start sm:self-auto">
          بيانات حقيقية 100%
        </span>
      </div>

      {dealerCars.length === 0 ? (
        <div className="p-8 text-center rounded-2xl bg-[#0e1013] border border-white/[0.08] text-xs text-slate-400">
          لا توجد سيارات في معرضك حالياً للمقارنة. أضف سيارة ليتم مقارنتها ببيانات السوق الحقيقية.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 p-5 rounded-2xl bg-[#0e1013] border border-white/[0.08] space-y-4">
            <div>
              <label className="text-[11px] font-bold text-slate-400 block mb-1">
                اختر السيارة للمقارنة
              </label>
              <select
                value={selectedCarId}
                onChange={(e) => setSelectedCarId(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl bg-[#14181f] border border-white/10 text-white font-bold"
              >
                {dealerCars.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.brand?.nameAr} {c.model?.nameAr} ({c.year}) — سعرك: {c.price?.toLocaleString()} د.أ
                  </option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="w-5 h-5 animate-spin text-amber-400" />
              </div>
            ) : referenceMarketPrice ? (
              <div
                className={`p-4 rounded-xl border space-y-1.5 ${
                  isCompetitive
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                }`}
              >
                <div className="flex items-center gap-2 font-black text-sm">
                  {isCompetitive ? <TrendingDown className="w-5 h-5 text-emerald-400" /> : <TrendingUp className="w-5 h-5 text-rose-400" />}
                  <span>
                    {delta === 0
                      ? 'سعرك مطابق تماماً لمتوسط التقييم العادل'
                      : isCompetitive
                      ? `أقل من التقييم السوقي بـ ${Math.abs(delta).toLocaleString()} د.أ (سعر لقطة ومنافس)`
                      : `أعلى من التقييم السوقي بـ ${delta.toLocaleString()} د.أ`}
                  </span>
                </div>
                <p className="text-xs opacity-90">
                  {isCompetitive
                    ? 'سعرك أقل من القيمة السوقية المقدّرة لهذه الفئة مما يمنحك أفضلية قوية لجذب المشترين.'
                    : 'السعر أعلى من القيمة السوقية المقدّرة؛ يمكنك إبراز المزايا والفحص أو مراجعة السعر.'}
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 flex items-start gap-2">
                <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>لا تتوفر إعلانات كافية أو تقييم مرجعي لهذا الموديل حالياً في المنصة.</span>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-3">
            <h4 className="font-bold text-sm text-white">الأرقام الفعلية المسجلة لهذا الموديل</h4>

            <div className="grid grid-cols-2 gap-3 text-center text-xs">
              <div className="p-3.5 rounded-2xl bg-[#0e1013] border border-white/[0.08]">
                <span className="text-[10px] text-slate-400 block">سعر سيارتك بالمعرض</span>
                <strong className="text-base font-black font-mono text-emerald-400">
                  {showroomCarPrice.toLocaleString()} د.أ
                </strong>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#0e1013] border border-white/[0.08]">
                <span className="text-[10px] text-slate-400 block">التقييم العادل بالذكاء الاصطناعي</span>
                <strong className="text-base font-black font-mono text-[#ffc640]">
                  {activeItem?.fairMarketValue ? `${activeItem.fairMarketValue.toLocaleString()} د.أ` : 'غير متوفر بعد'}
                </strong>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#0e1013] border border-white/[0.08]">
                <span className="text-[10px] text-slate-400 block">متوسط الإعلانات المماثلة ({activeItem?.peerCount || 0})</span>
                <strong className="text-base font-black font-mono text-white">
                  {activeItem?.peerAvg ? `${activeItem.peerAvg.toLocaleString()} د.أ` : 'لا توجد عروض كافية'}
                </strong>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#0e1013] border border-white/[0.08]">
                <span className="text-[10px] text-slate-400 block">نطاق الأسعار بالمنصة (أدنى - أعلى)</span>
                <strong className="text-sm font-black font-mono text-white">
                  {activeItem?.peerMin && activeItem?.peerMax
                    ? `${activeItem.peerMin.toLocaleString()} - ${activeItem.peerMax.toLocaleString()} د.أ`
                    : '—'}
                </strong>
              </div>
            </div>

            {activeItem && (
              <div className="p-3 rounded-xl bg-[#0e1013] border border-white/[0.08] flex items-center justify-between text-xs text-slate-300">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-emerald-400" />
                  <span>مدة عرض سيارتك الحالية:</span>
                </span>
                <strong className="text-emerald-400 font-mono">{activeItem.daysOnLot} يوم</strong>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
