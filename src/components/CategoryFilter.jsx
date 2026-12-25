export default function CategoryFilter({
  categories,
  selectedCategoryId,
  onSelectCategory,
}) {
  return (
    <div className="max-w-6xl mx-auto px-4 pt-5 pb-2">
      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        <button
          type="button"
          onClick={() => onSelectCategory(null)}
          className={`shrink-0 px-4 py-2 rounded-xl text-sm font-bold transition ${
            selectedCategoryId === null
              ? 'bg-teal-700 text-white shadow-sm'
              : 'bg-white text-slate-700 border border-slate-200 hover:border-teal-600'
          }`}
        >
          الكل
        </button>

        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategory(cat.id)}
            className={`shrink-0 px-4 py-2 rounded-xl text-sm font-bold transition ${
              selectedCategoryId === cat.id
                ? 'bg-teal-700 text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-teal-600'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>
    </div>
  );
}
