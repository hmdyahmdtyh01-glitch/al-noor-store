import { Plus, Minus, ShoppingCart, Package } from 'lucide-react';
import { formatEGP } from '../lib/formatters';

export default function ProductCard({
  product,
  categoryName,
  cartQuantity,
  onAddToCart,
  onUpdateQuantity,
}) {
  const isAvailable = product.in_stock;

  return (
    <article className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col">
      {/* صورة المنتج */}
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400">
            <Package className="w-12 h-12" />
          </div>
        )}

        <span
          className={`absolute top-2.5 right-2.5 text-xs font-bold px-2.5 py-1 rounded-lg shadow-sm ${
            isAvailable
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-700 text-white'
          }`}
        >
          {isAvailable ? 'متوفر' : 'نفذت الكمية'}
        </span>
      </div>

      {/* تفاصيل المنتج */}
      <div className="p-4 flex-1 flex flex-col">
        {categoryName && (
          <span className="text-xs font-semibold text-teal-700 mb-1">
            {categoryName}
          </span>
        )}

        <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-2">
          {product.name}
        </h3>

        {product.description && (
          <p className="mt-1.5 text-xs text-slate-500 leading-relaxed line-clamp-2 flex-1">
            {product.description}
          </p>
        )}

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <span className="text-lg font-extrabold text-teal-800">
            {formatEGP(product.price)}
          </span>

          {!isAvailable ? (
            <span className="text-xs font-semibold text-slate-400">
              غير متاح حالياً
            </span>
          ) : cartQuantity > 0 ? (
            <div className="inline-flex items-center gap-2 bg-teal-50 border border-teal-200 rounded-xl px-2 py-1">
              <button
                type="button"
                onClick={() => onUpdateQuantity(product.id, cartQuantity + 1)}
                className="w-7 h-7 rounded-lg bg-teal-700 text-white flex items-center justify-center hover:bg-teal-800"
                aria-label="زيادة الكمية"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <span className="text-sm font-extrabold text-teal-900 min-w-[20px] text-center">
                {cartQuantity}
              </span>
              <button
                type="button"
                onClick={() => onUpdateQuantity(product.id, cartQuantity - 1)}
                className="w-7 h-7 rounded-lg bg-white border border-teal-200 text-teal-800 flex items-center justify-center hover:bg-teal-100"
                aria-label="إنقاص الكمية"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onAddToCart(product)}
              className="inline-flex items-center gap-1.5 bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-bold px-3.5 py-2 rounded-xl transition active:scale-95"
            >
              <ShoppingCart className="w-4 h-4" />
              أضف للسلة
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
