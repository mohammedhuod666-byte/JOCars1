'use client';

import React, { useState } from 'react';
import { FileText, Printer, ShieldCheck } from 'lucide-react';

interface Props {
  dealerCars: any[];
  dealerName?: string;
  onShowToast: (msg: string) => void;
}

export function QuickSaleContract({ dealerCars, dealerName, onShowToast }: Props) {
  const [selectedCarId, setSelectedCarId] = useState(dealerCars[0]?.id || '');
  const [buyerName, setBuyerName] = useState('');
  const [buyerNationalId, setBuyerNationalId] = useState('');
  const [agreedPrice, setAgreedPrice] = useState(dealerCars[0]?.price || 18500);
  const [depositPaid, setDepositPaid] = useState(500);
  const [paymentMethod, setPaymentMethod] = useState('نقدي / تحويل كليك');
  const [notes, setNotes] = useState('السيارة مباعة على الفحص الفني المرفق، ويتم التنازل في دائرة الترخيص خلال 48 ساعة.');

  const car = dealerCars.find((c) => c.id === selectedCarId);
  const carTitle = car ? `${car.brand?.nameAr || ''} ${car.model?.nameAr || ''} ${car.year}` : 'مركبة سياحية';
  const remaining = Math.max(0, agreedPrice - depositPaid);

  const handlePrint = () => {
    onShowToast('جاري تجهيز نسخة العقد للطباعة أو الحفظ كـ PDF');
    window.print();
  };

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-gradient-to-r from-sky-500/15 via-indigo-500/10 to-emerald-500/15 border border-sky-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-500 text-white flex items-center justify-center shrink-0 shadow">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-white text-sm">مُنشئ عقد المبايعة وإيصال العربون الفوري</h3>
            <p className="text-[11px] text-slate-400">
              تجهيز وطباعة اتفاقية بيع مبدئية احترافية للمعرض محلياً في متصفحك (لا يتم تخزين بيانات المشتري على الخادم)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handlePrint}
          className="h-10 px-4 rounded-xl bg-[#ffc640] hover:bg-[#ffd266] text-[#0e1013] font-black text-xs flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>طباعة / حفظ PDF</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Form Inputs */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-[#0e1013] border border-white/[0.08] space-y-3">
          {dealerCars.length > 0 && (
            <div>
              <label className="block text-[11px] font-bold text-slate-400 mb-1">اختر السيارة من معرضك</label>
              <select
                value={selectedCarId}
                onChange={(e) => {
                  setSelectedCarId(e.target.value);
                  const found = dealerCars.find((c) => c.id === e.target.value);
                  if (found?.price) setAgreedPrice(found.price);
                }}
                className="w-full h-11 px-3 rounded-xl bg-[#14181f] border border-white/10 text-white text-xs font-bold"
              >
                {dealerCars.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.brand?.nameAr} {c.model?.nameAr} ({c.year}) — {c.price?.toLocaleString()} د.أ
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold text-slate-400 mb-1">اسم المشتري الكامل</label>
            <input
              type="text"
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              placeholder="مثال: أحمد محمد العمري"
              className="w-full h-10 px-3 rounded-xl bg-[#14181f] border border-white/10 text-white text-xs outline-none focus:border-[#ffc640]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 mb-1">الرقم الوطني للمشتري</label>
              <input
                type="text"
                value={buyerNationalId}
                onChange={(e) => setBuyerNationalId(e.target.value)}
                placeholder="اختياري"
                className="w-full h-10 px-3 rounded-xl bg-[#14181f] border border-white/10 text-white text-xs outline-none focus:border-[#ffc640]"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 mb-1">طريقة الدفع</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full h-10 px-2.5 rounded-xl bg-[#14181f] border border-white/10 text-white text-xs"
              >
                <option>نقدي / تحويل كليك</option>
                <option>تمويل بنكي</option>
                <option>شيك بنكي مصدق</option>
                <option>بدل + فرق</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 mb-1">السعر المتفق عليه (د.أ)</label>
              <input
                type="number"
                value={agreedPrice}
                onChange={(e) => setAgreedPrice(Number(e.target.value) || 0)}
                className="w-full h-10 px-3 rounded-xl bg-[#14181f] border border-white/10 text-white text-xs font-bold"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 mb-1">العربون المدفوع (د.أ)</label>
              <input
                type="number"
                value={depositPaid}
                onChange={(e) => setDepositPaid(Number(e.target.value) || 0)}
                className="w-full h-10 px-3 rounded-xl bg-[#14181f] border border-white/10 text-white text-xs font-bold"
                dir="ltr"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-400 mb-1">شروط وملاحظات إضافية</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-3 rounded-xl bg-[#14181f] border border-white/10 text-white text-xs outline-none focus:border-[#ffc640] resize-none"
            />
          </div>
        </div>

        {/* Live Contract Preview */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-white text-slate-900 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b-2 border-slate-200 pb-3">
            <div>
              <h4 className="text-lg font-black text-slate-900">اتفاقية مبايعة مركبة وإيصال عربون</h4>
              <p className="text-xs text-slate-500">صادرة عبر منصة JO Cars — {dealerName || 'معرض سيارات معتمد'}</p>
            </div>
            <span className="text-xs font-bold text-slate-600">{new Date().toLocaleDateString('ar-JO')}</span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div><span className="text-slate-500">البائع (المعرض):</span> <strong className="block text-slate-900">{dealerName || 'المعرض المعتمد'}</strong></div>
            <div><span className="text-slate-500">المشتري:</span> <strong className="block text-slate-900">{buyerName || '....................'}</strong></div>
            <div><span className="text-slate-500">المركبة:</span> <strong className="block text-slate-900">{carTitle}</strong></div>
            <div><span className="text-slate-500">الرقم الوطني:</span> <strong className="block text-slate-900">{buyerNationalId || '....................'}</strong></div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
              <span className="text-slate-500 block">إجمالي الثمن</span>
              <strong className="text-base font-black text-slate-900">{agreedPrice.toLocaleString()} د.أ</strong>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <span className="text-slate-500 block">العربون المقبوض</span>
              <strong className="text-base font-black text-emerald-700">{depositPaid.toLocaleString()} د.أ</strong>
            </div>
            <div className="p-3 rounded-xl bg-slate-100 border border-slate-200">
              <span className="text-slate-500 block">المتبقي عند التنازل</span>
              <strong className="text-base font-black text-slate-900">{remaining.toLocaleString()} د.أ</strong>
            </div>
          </div>

          <div className="text-xs text-slate-700 leading-relaxed space-y-1">
            <p><strong>طريقة الدفع:</strong> {paymentMethod}</p>
            <p><strong>الشروط:</strong> {notes}</p>
          </div>

          <div className="grid grid-cols-2 gap-6 pt-6 border-t border-slate-200 text-xs text-slate-600">
            <div className="text-center">
              <p className="font-bold mb-6">توقيع وختم البائع (المعرض)</p>
              <div className="border-b border-slate-400 w-3/4 mx-auto" />
            </div>
            <div className="text-center">
              <p className="font-bold mb-6">توقيع المشتري</p>
              <div className="border-b border-slate-400 w-3/4 mx-auto" />
            </div>
          </div>

          <p className="text-[10px] text-slate-400 flex items-center gap-1 pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>وثيقة مبدئية مساعدة للمعرض — التنازل الرسمي يتم حصراً في دائرة ترخيص السواقين والمركبات.</span>
          </p>
        </div>
      </div>
    </div>
  );
}
