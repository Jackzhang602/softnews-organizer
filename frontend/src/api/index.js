/**
 * 前端数据层 — 纯静态，无后端
 *
 * 从 /news_data.json 加载数据，在前端完成筛选、分页、分类、统计。
 */

import { autoClassify, generateSummary, extractTags, generateTrendAnalysis } from '../lib/ai'

// ---------------------------------------------------------------------------
// 数据加载 + 增强（只执行一次）
// ---------------------------------------------------------------------------

let _cache = null

async function loadRawNews() {
  if (_cache) return _cache
  const res = await fetch(import.meta.env.BASE_URL + 'news_data.json')
  const data = await res.json()
  _cache = (data.news || data).map(item => ({
    ...item,
    category: item.category && item.category !== '待分类'
      ? item.category
      : autoClassify(item),
    summary: item.summary && item.summary !== '待生成'
      ? item.summary
      : generateSummary(item.content || '', item.title || ''),
    tags: item.tags && item.tags.length > 0
      ? item.tags
      : extractTags(item.content || '', item.title || ''),
  }))
  return _cache
}

// ---------------------------------------------------------------------------
// 公开 API（保持与旧后端相同的返回结构，页面无需改动）
// ---------------------------------------------------------------------------

/**
 * 获取新闻列表（分页 + 筛选 + 搜索）
 * 返回 { total, page, page_size, total_pages, data }
 */
export async function fetchNews({ page = 1, pageSize = 10, category = '', keyword = '' } = {}) {
  let list = await loadRawNews()

  // 筛选
  if (category) {
    list = list.filter(n => n.category === category)
  }
  if (keyword) {
    const kw = keyword.toLowerCase()
    list = list.filter(n =>
      (n.title || '').toLowerCase().includes(kw)
      || (n.summary || '').toLowerCase().includes(kw)
      || (n.content || '').toLowerCase().includes(kw),
    )
  }

  // 按日期降序
  list = [...list].sort((a, b) => (b.date || '').localeCompare(a.date || ''))

  const total = list.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const start = (page - 1) * pageSize
  const data = list.slice(start, start + pageSize)

  return { total, page, page_size: pageSize, total_pages: totalPages, data }
}

/**
 * 获取单条新闻详情
 */
export async function fetchNewsDetail(id) {
  const list = await loadRawNews()
  return list.find(n => n.id === id) || null
}

/**
 * 获取分类列表 + 各分类数量
 * 返回 { total_categories, categories: [{name, count}] }
 */
export async function fetchCategories() {
  const list = await loadRawNews()
  const counter = {}
  for (const n of list) {
    const cat = n.category || '未分类'
    if (cat) counter[cat] = (counter[cat] || 0) + 1
  }
  const categories = Object.entries(counter)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count }))
  return { total_categories: categories.length, categories }
}

/**
 * 获取统计信息 + 趋势分析
 */
export async function fetchStats() {
  const list = await loadRawNews()
  return generateTrendAnalysis(list)
}
