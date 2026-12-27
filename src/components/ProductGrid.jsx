import ProductCard from './ProductCard';
import { AlertCircle, PackageSearch } from 'lucide-react';

export default function ProductGrid({
  products,
  categories,
  loading,
  error,
  cartItems,
  onAddToCart,
  onUpdateQuantity,
}) {
  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c.name]));
  const cartQtyMap = Object.fromEntries(cartItems.map((i) => [i.id, i.quantity]));

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div
            key={n}
            className="bg-white rounded-2xl border border-slate-200 h-80 animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-14 text-center">
        <AlertCircle className="w-12 h-12 text-rose-300 mx-auto mb-3" />
        <p className="text-slate-700 font-bold">تعذّر تحميل المنتجات</p>
        <p className="text-xs text-slate-500 mt-1">
          في مشكلة في الاتصال بالمتجر. حدّث الصفحة وحاول تاني.
        </p>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-14 text-center">
        <PackageSearch className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <p className="text-slate-600 font-bold">لا توجد منتجات مطابقة لبحثك حالياً</p>
        <p className="text-xs text-slate-400 mt-1">جرّب اختيار قسم آخر أو مسح كلمة البحث</p>
      </div>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-4 py-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            categoryName={categoryMap[product.category_id]}
            cartQuantity={cartQtyMap[product.id] || 0}
            onAddToCart={onAddToCart}
            onUpdateQuantity={onUpdateQuantity}
          />
        ))}
      </div>
    </section>
  );
}
