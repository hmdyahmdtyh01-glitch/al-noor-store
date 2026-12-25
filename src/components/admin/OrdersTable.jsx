import { ORDER_STATUSES, formatDateAR, formatEGP } from '../../lib/formatters';
import { Phone, MapPin } from 'lucide-react';

const STATUS_BADGE = {
  'جديد': 'bg-amber-100 text-amber-800 border-amber-200',
  'تم التأكيد': 'bg-sky-100 text-sky-800 border-sky-200',
  'جاري التوصيل': 'bg-indigo-100 text-indigo-800 border-indigo-200',
  'مكتمل': 'bg-emerald-100 text-emerald-800 border-emerald-200',
};

export default function OrdersTable({ orders, onStatusChange }) {
  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 text-sm font-semibold">
        لا توجد طلبات مسجلة حتى الآن. ستظهر هنا الطلبات المرسلة من سلة المشتريات.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <div
          key={order.id}
          className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <span className="text-xs font-bold text-slate-400">
                طلب #{order.id} • {formatDateAR(order.created_at)}
              </span>
              <h3 className="font-extrabold text-slate-900 text-base">
                {order.customer_name}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-extrabold text-teal-800 text-base">
                {formatEGP(order.total_price)}
              </span>
              <select
                value={order.status}
                onChange={(e) => onStatusChange(order.id, e.target.value)}
                className={`text-xs font-bold px-3 py-1.5 rounded-xl border outline-none cursor-pointer ${
                  STATUS_BADGE[order.status] || 'bg-slate-100 text-slate-700'
                }`}
              >
                {ORDER_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
            <p className="flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-teal-700 shrink-0" />
              <a
                href={`tel:${order.customer_phone}`}
                className="font-bold text-slate-800 hover:underline"
                dir="ltr"
              >
                {order.customer_phone}
              </a>
            </p>
            <p className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-teal-700 shrink-0" />
              <span>
                <strong>{order.delivery_area}:</strong> {order.delivery_address}
              </span>
            </p>
          </div>

          <div className="bg-slate-50 rounded-xl p-3 text-xs space-y-1">
            {(order.items || []).map((item, idx) => (
              <div key={idx} className="flex justify-between text-slate-700">
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span className="font-bold">
                  {formatEGP(Number(item.price) * item.quantity)}
                </span>
              </div>
            ))}
            {order.notes && (
              <p className="pt-1.5 border-t border-slate-200 text-slate-500">
                <strong>ملاحظات:</strong> {order.notes}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
