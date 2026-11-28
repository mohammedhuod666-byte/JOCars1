'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  Lock,
  Car,
  Loader2,
  ExternalLink,
} from 'lucide-react';

interface Props {
  dealerCars: any[];
  dealerName?: string;
  isVerified?: boolean;
  onShowToast: (msg: string) => void;
}

interface WholesaleCar {
  id: string;
  slug: string;
  title: string;
  showroomName: string;
  city: string;
  price: number;
  fairPriceEstimate: number | null;
  customsStatus: string | null;
  condition: string;
}

export function B2BWholesaleFloor({ onShowToast }: Props) {
  const [cars, setCars] = useState<WholesaleCar[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dealers/intelligence')
      .then((r) => r.json())
      .then((res) => {
        if (res?.success && res.data?.wholesaleCars) {
          setCars(res.data.wholesaleCars);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-gradient-to-r from-violet-500/15 via-indigo-500/10 to-sky-500/15 border border-violet-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-600 text-white flex items-center justify-center shadow shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-white text-sm">سوق المعارض والتجار المباشر (B2B)</h3>
            <p className="text-[11px] text-slate-400">
              يعرض سيارات المعارض والتجار الحقيقية المعتمدة في المنصة للتواصل المباشر الآمن دون أرقام وهمية
            </p>
          </div>
        </div>
        <Link
          href="/wholesale"
          className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-black flex items-center gap-1.5 self-start sm:self-auto"
        >
          <span>صفحة سوق الجملة</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-violet-400" />
        </div>
      ) : cars.length === 0 ? (
        <div className="p-8 text-center rounded-2xl bg-[#0e1013] border border-white/[0.08] space-y-2">
          <Car className="w-10 h-10 text-slate-600 mx-auto" />
          <p className="text-sm font-bold text-white">لا توجد سيارات من تجار آخرين حالياً</p>
          <p className="text-xs text-slate-400">عند نشر تجار ومعارض أخرى لسيارات معتمدة ستظهر هنا مباشرة.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {cars.map((car) => (
            <div
              key={car.id}
              className="p-4 rounded-2xl bg-[#0e1013] border border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <h4 className="font-black text-white text-sm">{car.title}</h4>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1 font-bold text-slate-300">
                    <Building2 className="w-3.5 h-3.5 text-violet-400" /> {car.showroomName}
                  </span>
                  <span>· {car.city}</span>
                  <span>· {car.condition}</span>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-4 pt-2 md:pt-0 border-t md:border-t-0 border-white/[0.06]">
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block">السعر المعروض</span>
                  <strong className="text-base font-black text-[#ffc640] font-mono">
                    {car.price.toLocaleString()} د.أ
                  </strong>
                </div>

                <Link
                  href={`/cars/${car.slug || car.id}`}
                  onClick={() => onShowToast('تم فتح الإعلان الحقيقي للتواصل مع المعرض')}
                  className="h-10 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-black flex items-center gap-1.5"
                >
                  <span>معاينة والتواصل</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
