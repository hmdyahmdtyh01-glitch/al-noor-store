import { ShoppingBag, Search, MapPin, ShieldCheck } from 'lucide-react';
import { STORE_NAME } from '../lib/formatters';

export default function Header({
  cartCount,
  onOpenCart,
  searchQuery,
  onSearchChange,
  onGoAdmin,
}) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          {/* اسم المتجر */}
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-teal-700 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              A
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-tight">
                {STORE_NAME}
              </h1>
              <p className="text-xs text-teal-700 font-medium flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                توصيل محلي داخل أسيوط
              </p>
            </div>
          </div>

          {/* أزرار الهيدر */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onGoAdmin}
              title="لوحة التحكم"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-teal-700 hover:bg-slate-100 transition"
            >
              <ShieldCheck className="w-4 h-4" />
              لوحة التحكم
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              className="relative inline-flex items-center gap-2 bg-teal-700 hover:bg-teal-800 text-white px-4 py-2.5 rounded-xl font-bold text-sm shadow-sm transition active:scale-95"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>السلة</span>
              {cartCount > 0 && (
                <span className="bg-amber-400 text-slate-900 text-xs font-extrabold px-2 py-0.5 rounded-full">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* شريط البحث للموبايل والديسكتوب */}
        <div className="mt-3 relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ابحث عن سماعة، كشاف، منظم مطبخ..."
            className="w-full bg-slate-100 focus:bg-white border border-transparent focus:border-teal-600 rounded-xl pr-10 pl-4 py-2.5 text-sm outline-none transition"
          />
        </div>
      </div>
    </header>
  );
}
