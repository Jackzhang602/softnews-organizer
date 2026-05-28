export default function StatCards({ total, categoryCounts, news }) {
  const catCount = categoryCounts.length

  // 计算时间跨度
  let dateSpan = '-'
  if (news.length > 0) {
    const dates = news.map(n => n.date).filter(Boolean).sort()
    if (dates.length > 1) {
      dateSpan = `${dates[0]} ~ ${dates[dates.length - 1]}`
    } else if (dates.length === 1) {
      dateSpan = dates[0]
    }
  }

  const cards = [
    { label: '新闻总数', value: total, icon: '📰', color: 'from-blue-500 to-blue-600' },
    { label: '分类数量', value: catCount, icon: '📂', color: 'from-emerald-500 to-emerald-600' },
    { label: '时间跨度', value: dateSpan, icon: '📅', color: 'from-violet-500 to-violet-600', isText: true },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map(card => (
        <div
          key={card.label}
          className="relative overflow-hidden rounded-xl bg-white shadow-sm border border-slate-100 p-5"
        >
          <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${card.color} opacity-10 rounded-bl-[40px]`} />
          <div className="flex items-center gap-3">
            <span className="text-2xl">{card.icon}</span>
            <div>
              <p className="text-xs text-slate-400 font-medium">{card.label}</p>
              {card.isText ? (
                <p className="text-sm font-semibold text-slate-700 mt-0.5">{card.value}</p>
              ) : (
                <p className="text-2xl font-bold text-slate-800 mt-0.5">{card.value}</p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
