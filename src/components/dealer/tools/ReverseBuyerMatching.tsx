'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Target,
  Send,
  DollarSign,
  MapPin,
  Car,
  Sparkles,
  Calendar,
  ShieldCheck,
  Loader2,
  ExternalLink,
} from 'lucide-react';

interface Props {
  dealerCars: any[];
  dealerName?: string;
  onShowToast: (msg: string) => void;
}

interface WantedRequest {
  id: string;
  title: string;
  brandName: string;
  modelName: string;
  yearRange: string;
  maxBudget: number;
  city: string;
  description: string;
  offersCount: number;
}

export function ReverseBuyerMatching({ dealerCars, onShowToast }: Props) {
  const [requests, setRequests] = useState<WantedRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [minBudgetFilter, setMinBudgetFilter] = useState<number>(0);

  useEffect(() => {
    fetch('/api/dealers/intelligence')
      .then((r) => r.json())
      .then((res) => {
        if (res?.success && res.data?.wantedRequests) {
          setRequests(res.data.wantedRequests);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filteredRequests = requests.filter((req) => !minBudgetFilter || req.maxBudget >= minBudgetFilter);

  const findMatchingCar = (req: WantedRequest) => {
    return dealerCars.find((c) => {
      const makeMatch = req.brandName && c.brand?.nameAr && c.brand.nameAr.includes(req.brandName);
      const budgetMatch = !req.maxBudget || c.price <= req.maxBudget * 1.08;
      return makeMatch && budgetMatch;
    });
  };

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-500/15 via-purple-500/10 to-emerald-500/15 border border-indigo-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow shrink-0">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-white text-sm">رادار الطلبات المعكوسة الآمن (Reverse Buyer Matching)</h3>
            <p className="text-[11px] text-slate-400">
              يعرض طلبات الشراء المنشورة في قسم «مطلوب للشراء» مع إخفاء الأرقام الخاصة تماماً — قدّم عرضك عبر المنصة باحترام
            </p>
          </div>
        </div>

        <select
          value={minBudgetFilter}
          onChange={(e) => setMinBudgetFilter(Number(e.target.value))}
          className="h-9 px-3 rounded-xl bg-[#0e1013] border border-white/10 text-xs text-slate-200 font-bold"
        >
          <option value={0}>جميع الميزانيات</option>
          <option value={10000}>أكثر من 10,000 د.أ</option>
          <option value={15000}>أكثر من 15,000 د.أ</option>
          <option value={20000}>أكثر من 20,000 د.أ</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="p-8 text-center rounded-2xl bg-[#0e1013] border border-white/[0.08] space-y-3">
          <Target className="w-10 h-10 text-slate-600 mx-auto" />
          <p className="text-sm font-bold text-white">لا توجد طلبات شراء مطابقة حالياً</p>
          <Link
            href="/wanted"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
          >
            <span>تصفح قسم السيارات المطلوبة</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRequests.map((req) => {
            const matchedCar = findMatchingCar(req);
            return (
              <div
                key={req.id}
                className="p-4 rounded-2xl bg-[#0e1013] border border-white/[0.08] flex flex-col justify-between gap-3.5"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-black text-white text-sm">{req.title}</h4>
                    {matchedCar && (
                      <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-black shrink-0">
                        مطابق لمخزونك
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 text-[11px] text-slate-300">
                    <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/[0.04]">
                      <Car className="w-3.5 h-3.5 text-[#ffc640]" />
                      {req.brandName} {req.modelName}
                    </span>
                    <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/[0.04]">
                      <Calendar className="w-3.5 h-3.5 text-sky-400" />
                      {req.yearRange}
                    </span>
                    {req.maxBudget > 0 && (
                      <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-500/10 text-emerald-300 font-bold">
                        <DollarSign className="w-3.5 h-3.5" />
                        حتى {req.maxBudget.toLocaleString()} د.أ
                      </span>
                    )}
                    <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/[0.04]">
                      <MapPin className="w-3.5 h-3.5 text-rose-400" />
                      {req.city}
                    </span>
                  </div>

                  {req.description && (
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{req.description}</p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/[0.06]">
                  <span className="text-[11px] text-slate-500 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{req.offersCount} عروض مقدمة</span>
                  </span>

                  <Link
                    href={`/wanted/${req.id}`}
                    onClick={() => onShowToast('يمكنك تقديم عرضك الرسمي للمشتري داخل صفحة الطلب بأمان')}
                    className="h-9 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black flex items-center gap-1.5 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>تقديم عرض رسمي</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
