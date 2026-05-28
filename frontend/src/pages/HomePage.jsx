import { useState, useEffect, useCallback } from 'react'
import { fetchNews, fetchCategories } from '../api'
import StatCards from '../components/StatCards'
import CategoryTabs from '../components/CategoryTabs'
import SearchBar from '../components/SearchBar'
import NewsCardList from '../components/NewsCardList'
import NewsModal from '../components/NewsModal'
import WordCloud from '../components/WordCloud'
import ExportButton from '../components/ExportButton'

const ALL_CATEGORIES = [
  '全部', '合作签约', '战略布局', '财务业绩', '技术产品',
  '人事变动', '行业活动', '政策关联',
]

export default function HomePage() {
  const [news, setNews] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [categoryCounts, setCategoryCounts] = useState([])
  const [activeCategory, setActiveCategory] = useState('全部')
  const [keyword, setKeyword] = useState('')
  const [selectedNews, setSelectedNews] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchCategories().then(data => {
      setCategoryCounts(data.categories || [])
    })
  }, [])

  const loadNews = useCallback(async () => {
    setLoading(true)
    try {
      const cat = activeCategory === '全部' ? '' : activeCategory
      const data = await fetchNews({ page, category: cat, keyword, pageSize: 10 })
      setNews(data.data || [])
      setTotal(data.total)
      setTotalPages(data.total_pages)
    } finally {
      setLoading(false)
    }
  }, [page, activeCategory, keyword])

  useEffect(() => {
    loadNews()
  }, [loadNews])

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat)
    setPage(1)
  }

  const handleSearch = (kw) => {
    setKeyword(kw)
    setPage(1)
  }

  const handlePageChange = (p) => {
    setPage(p)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-6">
      <StatCards
        total={total}
        categoryCounts={categoryCounts}
        news={news}
      />

      {/* 关键词词云 */}
      <div className="mt-5 bg-white rounded-xl border border-slate-100 shadow-sm p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-slate-700">热门关键词</h3>
        </div>
        <WordCloud />
      </div>

      <div className="mt-5 flex flex-col sm:flex-row gap-3 items-start">
        <CategoryTabs
          categories={ALL_CATEGORIES}
          categoryCounts={categoryCounts}
          active={activeCategory}
          onChange={handleCategoryChange}
        />
        <div className="flex items-center gap-2 shrink-0">
          <SearchBar value={keyword} onSearch={handleSearch} />
          <ExportButton />
        </div>
      </div>

      <NewsCardList
        news={news}
        loading={loading}
        onSelect={setSelectedNews}
      />

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-8">
          <button
            onClick={() => handlePageChange(page - 1)}
            disabled={page <= 1}
            className="px-3 py-1.5 rounded-lg text-sm border border-slate-200 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            上一页
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <button
              key={p}
              onClick={() => handlePageChange(p)}
              className={`w-8 h-8 rounded-lg text-sm font-medium transition ${
                p === page
                  ? 'bg-primary-600 text-white'
                  : 'hover:bg-slate-100 text-slate-600'
              }`}
            >
              {p}
            </button>
          ))}
          <button
            onClick={() => handlePageChange(page + 1)}
            disabled={page >= totalPages}
            className="px-3 py-1.5 rounded-lg text-sm border border-slate-200 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            下一页
          </button>
        </div>
      )}

      {selectedNews && (
        <NewsModal
          news={selectedNews}
          allNews={news}
          onClose={() => setSelectedNews(null)}
        />
      )}
    </main>
  )
}
