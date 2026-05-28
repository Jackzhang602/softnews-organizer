import { fetchNews, fetchStats, fetchCategories } from '../api'

export default function ExportButton() {
  const handleExport = async () => {
    const [newsData, stats, categories] = await Promise.all([
      fetchNews({ page: 1, pageSize: 100 }),
      fetchStats(),
      fetchCategories(),
    ])

    const news = newsData.data || []

    const lines = []
    lines.push('=' .repeat(60))
    lines.push('    软通新闻智能整理器 - 分析报告')
    lines.push('    生成时间: ' + new Date().toLocaleString('zh-CN'))
    lines.push('=' .repeat(60))
    lines.push('')

    lines.push('【总体概览】')
    lines.push(`  新闻总数: ${stats.total} 条`)
    lines.push(`  时间范围: ${stats.dateRange}`)
    lines.push(`  分类数量: ${categories.total_categories}`)
    lines.push('')

    lines.push('【分类统计】')
    for (const cat of categories.categories || []) {
      lines.push(`  ${cat.name}: ${cat.count} 条`)
    }
    lines.push('')

    lines.push('【高频关键词】')
    lines.push(`  ${(stats.hotKeywords || []).join('、')}`)
    lines.push('')

    lines.push('【新闻来源分布】')
    for (const s of stats.topSources || []) {
      lines.push(`  ${s.source}: ${s.count} 条`)
    }
    lines.push('')

    lines.push('【AI 趋势分析】')
    lines.push(`  ${stats.analysisText || ''}`)
    lines.push('')

    lines.push('-'.repeat(60))
    lines.push('【新闻详情列表】')
    lines.push('-'.repeat(60))
    lines.push('')

    for (const item of news) {
      lines.push(`[${item.date}] ${item.title}`)
      lines.push(`  分类: ${item.category}  |  来源: ${item.source}`)
      lines.push(`  摘要: ${item.summary || '无'}`)
      lines.push(`  关键词: ${(item.tags || []).join(', ')}`)
      lines.push(`  链接: ${item.url || '无'}`)
      lines.push('')
    }

    lines.push('=' .repeat(60))
    lines.push('报告结束')
    lines.push('=' .repeat(60))

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `软通新闻报告_${new Date().toISOString().slice(0, 10)}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <button
      onClick={handleExport}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium
                 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50
                 hover:border-primary-300 hover:text-primary-600 transition"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      导出报告
    </button>
  )
}
