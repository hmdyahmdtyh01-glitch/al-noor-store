import { Truck, MessageCircle, Banknote } from 'lucide-react';

export default function HeroBanner({ isDemoMode }) {
  return (
    <section className="max-w-6xl mx-auto px-4 pt-4">
      {isDemoMode && (
        <div className="mb-3 rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs sm:text-sm text-amber-900">
          <strong>وضع المعاينة التجريبي:</strong> يتم عرض منتجات تجريبية حالياً لحين ربط قاعدة بيانات Supabase في ملف <code dir="ltr" className="inline-block bg-amber-100 px-1.5 py-0.5 rounded font-mono">.env.local</code>.
        </div>
      )}

      <div className="rounded-2xl bg-gradient-to-l from-teal-800 to-teal-600 text-white p-5 sm:p-7 shadow-sm">
        <div className="max-w-2xl">
          <span className="inline-block bg-white/15 text-teal-50 text-xs font-semibold px-3 py-1 rounded-full mb-2.5">
            أسيوط • توصيل لباب البيت
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold leading-snug">
            إلكترونيات صغيرة ومنظمات وإكسسوارات منزلية بأسعار ممتازة
          </h2>
          <p className="mt-2 text-sm text-teal-50/90 leading-relaxed">
            اختر منتجاتك وأضفها للسلة، وأرسل طلبك مباشرة عبر واتساب بدون تعقيد.
          </p>

          <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold text-teal-50">
            <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg">
              <Truck className="w-4 h-4 text-amber-300" />
              شحن سريع داخل أسيوط
            </span>
            <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg">
              <Banknote className="w-4 h-4 text-amber-300" />
              الدفع عند الاستلام
            </span>
            <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg">
              <MessageCircle className="w-4 h-4 text-amber-300" />
              تأكيد فوري عبر واتساب
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
