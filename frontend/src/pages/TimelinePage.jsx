import { useState, useEffect } from 'react'
import { fetchNews } from '../api'

const catColors = {
  '合作签约': 'bg-amber-500',
  '战略布局': 'bg-purple-500',
  '财务业绩': 'bg-rose-500',
  '技术产品': 'bg-blue-500',
  '人事变动': 'bg-orange-500',
  '行业活动': 'bg-teal-500',
  '政策关联': 'bg-cyan-500',
}

const catDotColors = {
  '合作签约': 'bg-amber-100 ring-amber-500',
  '战略布局': 'bg-purple-100 ring-purple-500',
  '财务业绩': 'bg-rose-100 ring-rose-500',
  '技术产品': 'bg-blue-100 ring-blue-500',
  '人事变动': 'bg-orange-100 ring-orange-500',
  '行业活动': 'bg-teal-100 ring-teal-500',
  '政策关联': 'bg-cyan-100 ring-cyan-500',
}

export default function TimelinePage() {
  const [news, setNews] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCat, setSelectedCat] = useState('全部')

  useEffect(() => {
    fetchNews({ page: 1, pageSize: 100 }).then(data => {
      setNews(data.data || [])
      setLoading(false)
    })
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center py-32">
        <div className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    )
  }

  const filtered = selectedCat === '全部'
    ? news
    : news.filter(n => n.category === selectedCat)

  const sorted = [...filtered].sort((a, b) => (b.date || '').localeCompare(a.date || ''))

  const grouped = {}
  for (const item of sorted) {
    const month = (item.date || '').slice(0, 7)
    if (!grouped[month]) grouped[month] = []
    grouped[month].push(item)
  }

  const months = Object.keys(grouped).sort().reverse()

  const allCats = ['全部', ...new Set(news.map(n => n.category).filter(Boolean))]

  return (
    <main className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-slate-800">新闻时间线</h2>
        <div className="flex flex-wrap gap-1.5">
          {allCats.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCat(cat)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition ${
                selectedCat === cat
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-slate-500 border border-slate-200 hover:border-primary-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {months.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <div className="text-4xl mb-3">📭</div>
          <p>暂无匹配的新闻</p>
        </div>
      ) : (
        <div className="relative">
          <div className="absolute left-[18px] top-0 bottom-0 w-0.5 bg-slate-200" />

          {months.map(month => (
            <div key={month} className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 bg-primary-600 rounded-full flex items-center justify-center text-white text-xs font-bold z-10 shrink-0">
                  {month.slice(5)}
                </div>
                <h3 className="text-base font-bold text-slate-700">{month}</h3>
                <span className="text-xs text-slate-400">{grouped[month].length} 条新闻</span>
              </div>

              <div className="ml-[22px] pl-8 space-y-3 border-l-2 border-slate-100">
                {grouped[month].map(item => (
                  <div
                    key={item.id}
                    className="relative bg-white rounded-lg border border-slate-100 shadow-sm p-4 card-hover"
                  >
                    <div className={`absolute -left-[41px] top-4 w-3 h-3 rounded-full ring-2 ${catDotColors[item.category] || 'bg-slate-100 ring-slate-400'}`} />
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-xs text-slate-400">{item.date}</span>
                      <span className={`text-xs px-1.5 py-0.5 rounded text-white ${catColors[item.category] || 'bg-slate-400'}`}>
                        {item.category}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-slate-800 leading-snug">{item.title}</h4>
                    {item.summary && (
                      <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">{item.summary}</p>
                    )}
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-slate-400">{item.source}</span>
                      {item.url && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary-600 hover:underline"
                        >
                          查看原文
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
