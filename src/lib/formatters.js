export const STORE_NAME = import.meta.env.VITE_STORE_NAME || 'Al Noor Store';
export const WHATSAPP_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER || '201000000000').replace(/\D/g, '');

export const ASSIUT_AREAS = [
  'حي شرق أسيوط',
  'حي غرب أسيوط',
  'أسيوط الجديدة',
  'منفلوط',
  'ديروط',
  'القوصية',
  'أبنوب',
  'أبو تيج',
  'البداري',
  'ساحل سليم',
  'صدفا',
  'الغنايم',
  'الفتح',
];

export const ORDER_STATUSES = ['جديد', 'تم التأكيد', 'جاري التوصيل', 'مكتمل'];

export function formatEGP(amount) {
  const num = Number(amount) || 0;
  return `${num.toLocaleString('ar-EG')} ج.م`;
}

export function formatDateAR(dateString) {
  if (!dateString) return '';
  return new Intl.DateTimeFormat('ar-EG', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(dateString));
}

export function buildWhatsAppOrderUrl({
  customerName,
  customerPhone,
  deliveryArea,
  deliveryAddress,
  notes,
  items,
  totalPrice,
}) {
  const lines = [
    `مرحباً ${STORE_NAME}، أود تأكيد الطلب التالي:`,
    '',
    `👤 *الاسم:* ${customerName}`,
    `📱 *رقم الهاتف:* ${customerPhone}`,
    `📍 *المنطقة (أسيوط):* ${deliveryArea}`,
    `🏠 *العنوان بالتفصيل:* ${deliveryAddress}`,
    '',
    '🛒 *المنتجات المطلوبة:*',
    ...items.map(
      (item, idx) =>
        `${idx + 1}. ${item.name} × ${item.quantity} = ${Number(item.price) * item.quantity} ج.م`
    ),
    '',
    `💰 *الإجمالي:* ${totalPrice} ج.م`,
  ];

  if (notes?.trim()) {
    lines.push(`📝 *ملاحظات:* ${notes.trim()}`);
  }

  const text = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}
