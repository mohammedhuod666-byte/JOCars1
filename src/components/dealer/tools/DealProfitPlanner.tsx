'use client';

import React, { useState } from 'react';
import { Calculator, TrendingUp, DollarSign, ShieldCheck } from 'lucide-react';

export function DealProfitPlanner() {
  const [purchasePrice, setPurchasePrice] = useState(14500);
  const [customsCost, setCustomsCost] = useState(0);
  const [mechRecon, setMechRecon] = useState(350);
  const [bodyPaint, setBodyPaint] = useState(200);
  const [commission, setCommission] = useState(150);
  const [expectedDays, setExpectedDays] = useState(25);
  const [targetSellPrice, setTargetSellPrice] = useState(16900);

  const dailyLotCost = 3.5;
  const holdingTotal = Math.round(expectedDays * dailyLotCost);
  const totalCost = purchasePrice + customsCost + mechRecon + bodyPaint + commission + holdingTotal;
  const netProfit = targetSellPrice - totalCost;
  const roiPct = totalCost > 0 ? ((netProfit / totalCost) * 100).toFixed(1) : '0';

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-gradient-to-r from-[#ffc640]/15 via-amber-500/10 to-emerald-500/15 border border-[#ffc640]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#ffc640] text-[#0e1013] flex items-center justify-center shrink-0 shadow">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-white text-sm">حاسبة أرباح الصفقات وتكلفة التجهيز (Deal Profit Planner)</h3>
            <p className="text-[11px] text-slate-400">
              احسب صافي ربحك الحقيقي ونقطة التعادل قبل شراء أي سيارة شاملة التجهيز والدهان والعمولة وأيام الوقوف
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 p-5 rounded-2xl bg-[#0e1013] border border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {[
            { label: 'سعر الشراء الأساسي (د.أ)', val: purchasePrice, set: setPurchasePrice },
            { label: 'رسوم جمرك / تنازل إضافية (د.أ)', val: customsCost, set: setCustomsCost },
            { label: 'صيانة ميكانيك وكهرباء (د.أ)', val: mechRecon, set: setMechRecon },
            { label: 'دهان / تلميع / دراي كلين (د.أ)', val: bodyPaint, set: setBodyPaint },
            { label: 'عمولة بيع / تسويق (د.أ)', val: commission, set: setCommission },
            { label: 'أيام البقاء المتوقعة بالمعرض', val: expectedDays, set: setExpectedDays },
          ].map((field, idx) => (
            <div key={idx}>
              <label className="block text-[11px] font-bold text-slate-400 mb-1">{field.label}</label>
              <input
                type="number"
                min={0}
                value={field.val}
                onChange={(e) => field.set(Math.max(0, Number(e.target.value) || 0))}
                className="w-full h-11 px-3 rounded-xl bg-[#14181f] border border-white/10 text-white text-sm font-bold outline-none focus:border-[#ffc640]"
                dir="ltr"
              />
            </div>
          ))}

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold text-[#ffc640] mb-1">سعر البيع المستهدف (د.أ)</label>
            <input
              type="number"
              min={0}
              value={targetSellPrice}
              onChange={(e) => setTargetSellPrice(Math.max(0, Number(e.target.value) || 0))}
              className="w-full h-12 px-4 rounded-xl bg-[#14181f] border border-[#ffc640]/40 text-[#ffc640] text-base font-black outline-none focus:border-[#ffc640]"
              dir="ltr"
            />
          </div>
        </div>

        <div className="lg:col-span-5 p-5 rounded-2xl bg-[#0e1013] border border-white/[0.08] flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <h4 className="text-xs font-black text-slate-300 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-[#ffc640]" />
              <span>ملخص الجدوى المالية للصفقة</span>
            </h4>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-2 border-b border-white/[0.06]">
                <span className="text-slate-400">تكلفة الأرضية ({expectedDays} يوم × 3.5 د.أ)</span>
                <span className="font-bold text-white">{holdingTotal.toLocaleString()} د.أ</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/[0.06]">
                <span className="text-slate-400">نقطة التعادل (التكلفة الكلية)</span>
                <span className="font-black text-amber-300">{totalCost.toLocaleString()} د.أ</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/[0.06]">
                <span className="text-slate-400">العائد على الاستثمار (ROI)</span>
                <span className={`font-black ${Number(roiPct) >= 8 ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {roiPct}%
                </span>
              </div>
            </div>
          </div>

          <div
            className={`p-4 rounded-2xl border ${
              netProfit > 0
                ? 'bg-emerald-500/10 border-emerald-500/30'
                : 'bg-rose-500/10 border-rose-500/30'
            }`}
          >
            <p className="text-xs font-bold text-slate-300">صافي الربح المتوقع</p>
            <div className={`text-3xl font-black mt-1 ${netProfit > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {netProfit > 0 ? `+${netProfit.toLocaleString()}` : netProfit.toLocaleString()} <span className="text-sm">د.أ</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>{netProfit >= 800 ? 'صفقة مجزية وممتازة للمعرض' : netProfit > 0 ? 'هامش ربح مقبول — راقب أيام الوقوف' : 'تحذير: السعر أقل من التكلفة الإجمالية'}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
