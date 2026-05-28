export default function NewsCardList({ news, loading, onSelect }) {
  if (loading) {
    return (
      <div className="mt-6 flex justify-center py-20">
        <div className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    )
  }

  if (news.length === 0) {
    return (
      <div className="mt-12 text-center py-16 text-slate-400">
        <div className="text-4xl mb-3">📭</div>
        <p>暂无匹配的新闻</p>
      </div>
    )
  }

  // 分类对应的颜色
  const catColors = {
    '合作签约': 'bg-amber-50 text-amber-700',
    '战略布局': 'bg-purple-50 text-purple-700',
    '财务业绩': 'bg-rose-50 text-rose-700',
    '技术产品': 'bg-blue-50 text-blue-700',
    '人事变动': 'bg-orange-50 text-orange-700',
    '行业活动': 'bg-teal-50 text-teal-700',
    '政策关联': 'bg-cyan-50 text-cyan-700',
    // 兼容旧分类
    '中标': 'bg-green-50 text-green-700',
    '合作': 'bg-amber-50 text-amber-700',
    '产品': 'bg-blue-50 text-blue-700',
    '财报': 'bg-rose-50 text-rose-700',
    '品牌': 'bg-purple-50 text-purple-700',
    '海外': 'bg-indigo-50 text-indigo-700',
    '认证': 'bg-teal-50 text-teal-700',
    '行业活动': 'bg-emerald-50 text-emerald-700',
    '基建': 'bg-slate-50 text-slate-700',
    '公司公告': 'bg-gray-50 text-gray-700',
    '战略': 'bg-purple-50 text-purple-700',
    '生态': 'bg-lime-50 text-lime-700',
    '股东动态': 'bg-rose-50 text-rose-700',
  }

  return (
    <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
      {news.map(item => (
        <div
          key={item.id}
          onClick={() => onSelect(item)}
          className="card-hover bg-white rounded-xl border border-slate-100 p-5 cursor-pointer"
        >
          {/* 分类 + 日期 */}
          <div className="flex items-center justify-between mb-2.5">
            <span className={`text-xs font-medium px-2 py-0.5 rounded-md ${catColors[item.category] || 'bg-slate-50 text-slate-600'}`}>
              {item.category}
            </span>
            <span className="text-xs text-slate-400">{item.date}</span>
          </div>

          {/* 标题 */}
          <h3 className="text-base font-semibold text-slate-800 leading-snug line-clamp-2">
            {item.title}
          </h3>

          {/* AI 摘要 */}
          <p className="mt-2 text-sm text-slate-500 leading-relaxed line-clamp-2">
            {item.summary || item.content?.slice(0, 80) + '...'}
          </p>

          {/* 来源 + 标签 */}
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-slate-400">{item.source}</span>
            <div className="flex gap-1">
              {(item.tags || []).slice(0, 3).map(tag => (
                <span
                  key={tag}
                  className="text-xs bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
