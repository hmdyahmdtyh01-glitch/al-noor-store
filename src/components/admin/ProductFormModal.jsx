import { useState } from 'react';
import { X, Upload, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export default function ProductFormModal({
  product,
  categories,
  onClose,
  onSaved,
}) {
  const isEditing = Boolean(product);

  const [name, setName] = useState(product?.name || '');
  const [categoryId, setCategoryId] = useState(
    product?.category_id || categories[0]?.id || ''
  );
  const [price, setPrice] = useState(product?.price ?? '');
  const [wholesalePrice, setWholesalePrice] = useState(
    product?.wholesale_price ?? ''
  );
  const [description, setDescription] = useState(product?.description || '');
  const [imageUrl, setImageUrl] = useState(product?.image_url || '');
  const [inStock, setInStock] = useState(product?.in_stock ?? true);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file || !supabase) return;

    setError('');
    setUploading(true);

    try {
      const ext = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const filePath = `products/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('product-images')
        .getPublicUrl(filePath);

      setImageUrl(data.publicUrl);
    } catch (err) {
      console.error(err);
      setError('فشل رفع الصورة. تأكد من إنشاء Bucket باسم product-images في Supabase.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!supabase) return;

    setError('');
    setSaving(true);

    const payload = {
      name: name.trim(),
      category_id: categoryId ? Number(categoryId) : null,
      price: Number(price),
      wholesale_price: wholesalePrice === '' ? null : Number(wholesalePrice),
      description: description.trim(),
      image_url: imageUrl.trim(),
      in_stock: inStock,
    };

    try {
      if (isEditing) {
        const { error: updateError } = await supabase
          .from('products')
          .update(payload)
          .eq('id', product.id);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from('products')
          .insert([payload]);
        if (insertError) throw insertError;
      }

      onSaved();
      onClose();
    } catch (err) {
      console.error(err);
      setError('تعذر حفظ المنتج. تأكد من البيانات والصلاحيات.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-extrabold text-slate-900">
            {isEditing ? 'تعديل المنتج' : 'إضافة منتج جديد'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              اسم المنتج *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: سماعة بلوتوث لاسلكية"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                القسم *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white outline-none focus:border-teal-600"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                سعر البيع (جنيه مصري) *
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.5"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="250"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              سعر الجملة / التكلفة (اختياري — لحساب هامش الربح داخلياً)
            </label>
            <input
              type="number"
              min="0"
              step="0.5"
              value={wholesalePrice}
              onChange={(e) => setWholesalePrice(e.target.value)}
              placeholder="170"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              وصف مختصر للمنتج
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="اكتب أهم مميزات المنتج في سطرين..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600"
            />
          </div>

          {/* رفع صورة المنتج إلى Supabase Storage */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              صورة المنتج
            </label>

            <div className="flex items-center gap-3">
              <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition">
                {uploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Upload className="w-4 h-4" />
                )}
                {uploading ? 'جاري الرفع...' : 'رفع صورة من الجهاز'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>

              {imageUrl && (
                <img
                  src={imageUrl}
                  alt="معاينة"
                  className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                />
              )}
            </div>

            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="أو الصق رابط الصورة مباشرة هنا"
              className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs outline-none focus:border-teal-600"
              dir="ltr"
            />
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => setInStock(e.target.checked)}
              className="w-4 h-4 accent-teal-700 rounded"
            />
            <span className="text-sm font-bold text-slate-800">
              المنتج متوفر حالياً للطلب
            </span>
          </label>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white text-sm font-bold"
            >
              {saving ? 'جاري الحفظ...' : isEditing ? 'حفظ التعديلات' : 'إضافة المنتج'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
