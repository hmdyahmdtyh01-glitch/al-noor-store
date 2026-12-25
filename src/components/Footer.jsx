import { STORE_NAME } from '../lib/formatters';

export default function Footer({ onGoAdmin }) {
  return (
    <footer className="mt-12 border-t border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <p>© {new Date().getFullYear()} {STORE_NAME} — توصيل محلي داخل محافظة أسيوط.</p>
        <button
          type="button"
          onClick={onGoAdmin}
          className="text-slate-500 hover:text-teal-700 font-semibold underline underline-offset-4"
        >
          دخول الإدارة (لوحة التحكم)
        </button>
      </div>
    </footer>
  );
}
