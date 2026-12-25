import { useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  LogOut,
  Store,
  Package,
  ClipboardList,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatEGP } from '../../lib/formatters';
import ProductFormModal from './ProductFormModal';
import OrdersTable from './OrdersTable';

export default function AdminDashboard({
  categories,
  products,
  onRefreshStore,
  onBackToStore,
}) {
  const [activeTab, setActiveTab] = useState('products');
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c.name]));

  async function fetchOrders() {
    if (!supabase) return;
    setLoadingOrders(true);
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setOrders(data);
    }
    setLoadingOrders(false);
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  async function handleDeleteProduct(productId, productName) {
    if (!supabase) return;
    const confirmed = window.confirm(`هل أنت متأكد من حذف "${productName}"؟`);
    if (!confirmed) return;

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', productId);

    if (!error) {
      onRefreshStore();
    }
  }

  async function handleOrderStatusChange(orderId, newStatus) {
    if (!supabase) return;
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId);

    if (!error) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
    }
  }

  async function handleSignOut() {
    if (supabase) {
      await supabase.auth.signOut();
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* شريط علوي */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <h1 className="font-extrabold text-lg text-slate-900">
            لوحة تحكم المتجر
          </h1>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700"
            >
              <Store className="w-4 h-4" />
              عرض المتجر
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700"
            >
              <LogOut className="w-4 h-4" />
              خروج
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-5">
        {/* التبويبات */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition ${
                activeTab === 'products'
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Package className="w-4 h-4" />
              المنتجات ({products.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('orders');
                fetchOrders();
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition ${
                activeTab === 'orders'
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              الطلبات ({orders.length})
            </button>
          </div>

          {activeTab === 'products' && (
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-2 bg-teal-700 hover:bg-teal-800 text-white text-sm font-bold px-4 py-2.5 rounded-xl shadow-sm"
            >
              <Plus className="w-4 h-4" />
              إضافة منتج جديد
            </button>
          )}
        </div>

        {/* تبويب المنتجات */}
        {activeTab === 'products' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {products.map((p) => {
              const margin =
                p.wholesale_price != null
                  ? Number(p.price) - Number(p.wholesale_price)
                  : null;

              return (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-slate-200 p-3.5 flex items-center gap-3.5 shadow-xs"
                >
                  <img
                    src={p.image_url || 'https://placehold.co/120x120?text=No+Image'}
                    alt={p.name}
                    className="w-20 h-20 rounded-xl object-cover bg-slate-100 shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-teal-700">
                        {categoryMap[p.category_id] || 'بدون قسم'}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          p.in_stock
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {p.in_stock ? 'متوفر' : 'غير متوفر'}
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-sm truncate mt-0.5">
                      {p.name}
                    </h3>

                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                      <span className="font-extrabold text-teal-800">
                        البيع: {formatEGP(p.price)}
                      </span>
                      {p.wholesale_price != null && (
                        <span className="text-slate-500">
                          الجملة: {formatEGP(p.wholesale_price)}
                        </span>
                      )}
                      {margin !== null && (
                        <span className="text-emerald-700 font-bold">
                          الربح: {formatEGP(margin)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProduct(p);
                        setModalOpen(true);
                      }}
                      className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                      title="تعديل"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(p.id, p.name)}
                      className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                      title="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* تبويب الطلبات */}
        {activeTab === 'orders' &&
          (loadingOrders ? (
            <p className="text-center py-10 text-sm text-slate-500">
              جاري تحميل الطلبات...
            </p>
          ) : (
            <OrdersTable
              orders={orders}
              onStatusChange={handleOrderStatusChange}
            />
          ))}
      </main>

      {modalOpen && (
        <ProductFormModal
          product={editingProduct}
          categories={categories}
          onClose={() => setModalOpen(false)}
          onSaved={onRefreshStore}
        />
      )}
    </div>
  );
}
