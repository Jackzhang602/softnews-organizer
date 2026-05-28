import { useEffect } from 'react'

const catColors = {
  '合作签约': 'bg-amber-100 text-amber-700',
  '战略布局': 'bg-purple-100 text-purple-700',
  '财务业绩': 'bg-rose-100 text-rose-700',
  '技术产品': 'bg-blue-100 text-blue-700',
  '人事变动': 'bg-orange-100 text-orange-700',
  '行业活动': 'bg-teal-100 text-teal-700',
  '政策关联': 'bg-cyan-100 text-cyan-700',
  '中标': 'bg-green-100 text-green-700',
  '合作': 'bg-amber-100 text-amber-700',
  '产品': 'bg-blue-100 text-blue-700',
  '财报': 'bg-rose-100 text-rose-700',
  '品牌': 'bg-purple-100 text-purple-700',
  '海外': 'bg-indigo-100 text-indigo-700',
  '认证': 'bg-teal-100 text-teal-700',
  '基建': 'bg-slate-100 text-slate-700',
  '公司公告': 'bg-gray-100 text-gray-700',
  '战略': 'bg-purple-100 text-purple-700',
  '生态': 'bg-lime-100 text-lime-700',
  '股东动态': 'bg-rose-100 text-rose-700',
}

export default function NewsModal({ news, allNews, onClose }) {
  // 锁定 body 滚动
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  // ESC 关闭
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  // 相关新闻：同分类，排除自身
  const related = allNews.filter(
    n => n.category === news.category && n.id !== news.id
  ).slice(0, 3)

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-10 pb-10 px-4 bg-black/40 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="modal-enter bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* 头部 */}
        <div className="bg-gradient-to-r from-primary-700 to-primary-800 px-6 py-5 text-white">
          <div className="flex items-center justify-between mb-3">
            <span className={`text-xs font-medium px-2.5 py-1 rounded-md ${catColors[news.category] || 'bg-white/20 text-white'}`}>
              {news.category}
            </span>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/20 transition text-white/80 hover:text-white"
            >
              ✕
            </button>
          </div>
          <h2 className="text-xl font-bold leading-snug">{news.title}</h2>
          <div className="flex items-center gap-4 mt-3 text-sm text-blue-200">
            <span>{news.source}</span>
            <span>{news.date}</span>
          </div>
        </div>

        {/* 正文 */}
        <div className="px-6 py-5">
          {news.summary && (
            <div className="bg-primary-50 border border-primary-100 rounded-lg px-4 py-3 mb-5">
              <p className="text-sm text-primary-700 font-medium mb-1">AI 摘要</p>
              <p className="text-sm text-primary-800 leading-relaxed">{news.summary}</p>
            </div>
          )}

          <p className="text-slate-700 leading-relaxed text-[15px]">{news.content}</p>

          {/* 标签 */}
          {news.tags && news.tags.length > 0 && (
            <div className="mt-5 pt-4 border-t border-slate-100">
              <p className="text-xs text-slate-400 font-medium mb-2">关键词标签</p>
              <div className="flex flex-wrap gap-2">
                {news.tags.map(tag => (
                  <span
                    key={tag}
                    className="bg-slate-100 text-slate-600 text-xs px-2.5 py-1 rounded-md"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* 来源链接 */}
          {news.url && (
            <div className="mt-4 pt-4 border-t border-slate-100">
              <a
                href={news.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700 hover:underline transition"
              >
                查看原文
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            </div>
          )}

          {/* 相关新闻 */}
          {related.length > 0 && (
            <div className="mt-5 pt-4 border-t border-slate-100">
              <p className="text-xs text-slate-400 font-medium mb-3">相关新闻</p>
              <div className="space-y-2.5">
                {related.map(r => (
                  <a
                    key={r.id}
                    href={r.url || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block bg-slate-50 hover:bg-slate-100 rounded-lg px-3.5 py-2.5 transition group"
                  >
                    <p className="text-sm text-slate-700 font-medium group-hover:text-primary-600 transition line-clamp-1">
                      {r.title}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">{r.date} · {r.source}</p>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
