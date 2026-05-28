import { useState, useEffect } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { fetchStats, fetchNews } from '../api'

const PIE_COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
  '#06b6d4', '#f97316', '#6366f1', '#ec4899', '#14b8a6',
]

// 处理时间分布数据：将所有新闻按日期聚合
function buildDateData(newsList) {
  const dateMap = {}
  newsList.forEach(n => {
    const d = n.date
    if (d) dateMap[d] = (dateMap[d] || 0) + 1
  })
  if (Object.keys(dateMap).length === 0) return []

  const sorted = Object.entries(dateMap).sort(([a], [b]) => a.localeCompare(b))
  const start = new Date(sorted[0][0])
  const end = new Date(sorted[sorted.length - 1][0])

  const result = []
  const cur = new Date(start)
  while (cur <= end) {
    const key = cur.toISOString().slice(0, 10)
    const label = `${cur.getMonth() + 1}/${cur.getDate()}`
    result.push({ date: label, count: dateMap[key] || 0 })
    cur.setDate(cur.getDate() + 1)
  }
  return result
}

export default function TrendPage() {
  const [stats, setStats] = useState(null)
  const [dateData, setDateData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [statsData, newsData] = await Promise.all([
          fetchStats(),
          fetchNews({ page: 1, pageSize: 100 }),
        ])
        setStats(statsData)
        setDateData(buildDateData(newsData.data || []))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center py-32">
        <div className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    )
  }

  if (!stats) return null

  const pieData = Object.entries(stats.categoryDistribution || {}).map(
    ([name, value]) => ({ name, value })
  )

  return (
    <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <h2 className="text-xl font-bold text-slate-800">趋势分析</h2>

      {/* 统计概览 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: '收录新闻', value: stats.total, icon: '📰' },
          { label: '时间范围', value: stats.dateRange, isText: true, icon: '📅' },
          { label: '分类数', value: pieData.length, icon: '📂' },
          { label: '热词数', value: stats.hotKeywords?.length || 0, icon: '🔥' },
        ].map(card => (
          <div
            key={card.label}
            className="bg-white rounded-xl border border-slate-100 shadow-sm p-4"
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{card.icon}</span>
              <span className="text-xs text-slate-400 font-medium">{card.label}</span>
            </div>
            {card.isText ? (
              <p className="text-xs font-semibold text-slate-700">{card.value}</p>
            ) : (
              <p className="text-2xl font-bold text-slate-800">{card.value}</p>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 时间分布柱状图 */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-100 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">新闻时间分布</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dateData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  fontSize: 13,
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                }}
              />
              <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} name="新闻数量" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* 分类占比饼图 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">分类占比</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="45%"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={2}
                dataKey="value"
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
                labelLine={false}
              >
                {pieData.map((_, idx) => (
                  <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Legend
                wrapperStyle={{ fontSize: 12 }}
                formatter={(value) => (
                  <span className="text-slate-600">{value}</span>
                )}
              />
              <Tooltip
                contentStyle={{
                  fontSize: 13,
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 热词 */}
      {stats.hotKeywords?.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">高频关键词</h3>
          <div className="flex flex-wrap gap-2">
            {stats.hotKeywords.map((kw, i) => (
              <span
                key={kw}
                className="inline-block px-3 py-1.5 rounded-lg text-sm font-medium transition hover:scale-105"
                style={{
                  backgroundColor: PIE_COLORS[i % PIE_COLORS.length] + '18',
                  color: PIE_COLORS[i % PIE_COLORS.length],
                }}
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* AI 分析文本 */}
      {stats.analysisText && (
        <div className="bg-gradient-to-br from-primary-50 to-blue-50 rounded-xl border border-primary-100 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-6 h-6 bg-primary-600 rounded-md flex items-center justify-center">
              <span className="text-white text-xs font-bold">AI</span>
            </div>
            <h3 className="text-sm font-semibold text-primary-800">智能趋势分析</h3>
          </div>
          <p className="text-sm text-primary-900 leading-relaxed">
            {stats.analysisText}
          </p>
        </div>
      )}

      {/* 来源统计 */}
      {stats.topSources?.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">主要新闻来源</h3>
          <div className="space-y-2">
            {stats.topSources.map((s, i) => (
              <div key={s.source} className="flex items-center gap-3">
                <span className="w-5 text-xs text-slate-400 text-right">{i + 1}</span>
                <span className="flex-1 text-sm text-slate-700">{s.source}</span>
                <div className="w-32 bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="h-full bg-primary-500 rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.round(s.count / stats.total * 100)}%`,
                    }}
                  />
                </div>
                <span className="text-xs text-slate-500 w-6 text-right">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  )
}
