import { STORE_NAME } from '../lib/formatters';

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <p>© {new Date().getFullYear()} {STORE_NAME} — توصيل محلي داخل محافظة أسيوط.</p>
      </div>
    </footer>
  );
}
