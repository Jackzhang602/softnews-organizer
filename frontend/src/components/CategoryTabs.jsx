export default function CategoryTabs({ categories, categoryCounts, active, onChange }) {
  const getCount = (name) => {
    if (name === '全部') return null
    const found = categoryCounts.find(c => c.name === name)
    return found ? found.count : null
  }

  return (
    <div className="flex flex-wrap gap-1.5 flex-1">
      {categories.map(cat => {
        const isActive = active === cat
        const count = getCount(cat)
        return (
          <button
            key={cat}
            onClick={() => onChange(cat)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              isActive
                ? 'bg-primary-600 text-white shadow-md shadow-primary-600/25'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-primary-300 hover:text-primary-600'
            }`}
          >
            {cat}
            {count !== null && (
              <span className={`ml-1 text-xs ${isActive ? 'text-blue-200' : 'text-slate-400'}`}>
                {count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
