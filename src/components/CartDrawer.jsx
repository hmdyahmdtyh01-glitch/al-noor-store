import { useState } from 'react';
import { X, Plus, Minus, Trash2, MessageCircle, ShoppingBag } from 'lucide-react';
import {
  ASSIUT_AREAS,
  buildWhatsAppOrderUrl,
  formatEGP,
} from '../lib/formatters';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryArea, setDeliveryArea] = useState(ASSIUT_AREAS[0]);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const totalPrice = cartItems.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  async function handleCheckout(e) {
    e.preventDefault();
    setError('');

    if (cartItems.length === 0) return;
    if (!customerName.trim() || !customerPhone.trim() || !deliveryAddress.trim()) {
      setError('من فضلك أكمل الاسم ورقم الهاتف والعنوان داخل أسيوط.');
      return;
    }

    setSubmitting(true);

    try {
      // تسجيل الطلب في Supabase إن كان مفعّلاً
      if (isSupabaseConfigured && supabase) {
        const { error: insertError } = await supabase.from('orders').insert([
          {
            customer_name: customerName.trim(),
            customer_phone: customerPhone.trim(),
            delivery_area: deliveryArea,
            delivery_address: deliveryAddress.trim(),
            notes: notes.trim(),
            items: cartItems.map((item) => ({
              id: item.id,
              name: item.name,
              price: Number(item.price),
              quantity: item.quantity,
            })),
            total_price: totalPrice,
            status: 'جديد',
          },
        ]);

        if (insertError) {
          console.error('Failed to log order:', insertError);
        }
      }

      const whatsappUrl = buildWhatsAppOrderUrl({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        deliveryArea,
        deliveryAddress: deliveryAddress.trim(),
        notes,
        items: cartItems,
        totalPrice,
      });

      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      onClearCart();
      onClose();
    } catch (err) {
      console.error(err);
      setError('حدث خطأ غير متوقع، حاول مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs">
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        {/* رأس السلة */}
        <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-teal-700" />
            <h2 className="font-extrabold text-slate-900">سلة المشتريات</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500"
            aria-label="إغلاق السلة"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* محتوى السلة */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cartItems.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="font-bold text-slate-600">السلة فارغة حالياً</p>
              <p className="text-xs text-slate-400 mt-1">
                أضف منتجات من المتجر لإتمام الطلب عبر واتساب
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200"
                  >
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm text-slate-900 truncate">
                        {item.name}
                      </h3>
                      <p className="text-xs font-bold text-teal-700 mt-0.5">
                        {formatEGP(Number(item.price) * item.quantity)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                        className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-bold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                        className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                      aria-label="حذف المنتج"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* نموذج بيانات التوصيل في أسيوط */}
              <form id="checkout-form" onSubmit={handleCheckout} className="space-y-3 pt-3 border-t border-slate-200">
                <h3 className="font-extrabold text-sm text-slate-900">
                  بيانات التوصيل (داخل أسيوط)
                </h3>

                {error && (
                  <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-2.5">
                    {error}
                  </p>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    الاسم بالكامل *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="مثال: أحمد محمد"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    رقم الهاتف (يفضل عليه واتساب) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="01012345678"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    المنطقة / المركز في أسيوط *
                  </label>
                  <select
                    value={deliveryArea}
                    onChange={(e) => setDeliveryArea(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white outline-none focus:border-teal-600"
                  >
                    {ASSIUT_AREAS.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    العنوان بالتفصيل *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="اسم الشارع، رقم العمارة، علامة مميزة..."
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    ملاحظات إضافية (اختياري)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="مثال: التواصل بعد الساعة 5 مساءً"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600"
                  />
                </div>
              </form>
            </>
          )}
        </div>

        {/* الفوتر وزر واتساب */}
        {cartItems.length > 0 && (
          <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-3">
            <div className="flex items-center justify-between text-base font-extrabold text-slate-900">
              <span>إجمالي الطلب:</span>
              <span className="text-teal-800">{formatEGP(totalPrice)}</span>
            </div>

            <button
              type="submit"
              form="checkout-form"
              disabled={submitting}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-extrabold py-3 rounded-xl flex items-center justify-center gap-2 shadow-sm transition active:scale-95"
            >
              <MessageCircle className="w-5 h-5" />
              {submitting ? 'جاري تجهيز الطلب...' : 'إتمام الطلب عبر واتساب'}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
