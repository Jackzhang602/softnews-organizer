/**
 * 软通新闻智能处理模块（前端 JS 版）
 *
 * 移植自 backend/ai_processor.py，基于规则实现：
 * - autoClassify      自动分类
 * - generateSummary   生成一句话摘要
 * - extractTags       提取关键词标签
 * - generateTrendAnalysis  生成趋势分析报告
 *
 * TODO: 未来可替换为调用大模型 API（Claude / GPT / 通义千问）。
 */

// ---------------------------------------------------------------------------
// 分类规则
// ---------------------------------------------------------------------------
const CATEGORY_RULES = [
  ['合作签约', [
    '战略合作', '合作', '签约', '携手', '联合发布', '达成合作',
    '合作伙伴', '生态伙伴', '协议', '联手',
  ]],
  ['战略布局', [
    '战略', '布局', '出海', '海外', '国际化', '转型', '升级',
    '新品牌', '品牌焕新', '品牌发布', '智能制造基地', '总部',
    '基建', '投用', '竣工',
  ]],
  ['财务业绩', [
    '营收', '利润', '财报', '年报', '一季报', '半年报', '三季报',
    '净利润', '营业收入', '同比增长', '增长', '减持', '套现',
    '股东', '增持', '担保', '股份',
  ]],
  ['技术产品', [
    '发布', '新品', '产品', '解决方案', '平台', '工作站', '服务器',
    '台式机', '笔记本', '机器人', 'AI', '智能', '算力',
    '昇腾', '鲲鹏', 'GPU', '芯片', '具身智能', '大模型',
    'FunAI', '天曜', '超锐',
  ]],
  ['人事变动', [
    '任命', '离职', '辞任', '就任', '履新', '人事', '董事长',
    'CEO', '高管', '管理层变动',
  ]],
  ['行业活动', [
    '论坛', '大会', '峰会', '展会', '展览', 'MWC', '博览会',
    '走进', '座谈', '交流', '分享', '演讲', '致辞',
    '揭牌', '参观',
  ]],
  ['政策关联', [
    '工信部', '国家', '政府', '政策', '信创', '国产化', '自主可控',
    '中直机关', '全国人大', '赛宝', '中试',
  ]],
]

// ---------------------------------------------------------------------------
// 停用词
// ---------------------------------------------------------------------------
const STOP_WORDS = new Set([
  '的', '了', '在', '是', '和', '与', '及', '等', '中', '为',
  '对', '以', '将', '从', '到', '上', '下', '个', '一', '不',
  '也', '被', '有', '这', '那', '其', '之', '已', '或', '更',
  '由', '于', '着', '该', '并', '向', '可', '能', '要', '会',
  '让', '据', '称', '年', '月', '日', '公司', '集团', '股份',
  '通过', '实现', '进行', '成为', '作为', '覆盖', '进一步',
  '超过', '预计', '标志着', '提升', '推动', '助力', '加速',
  '有限公司', '信息技术', '有限', '股份有限',
])

// ---------------------------------------------------------------------------
// 工具函数
// ---------------------------------------------------------------------------

/** 中文分词（2-4字滑动窗口） */
function extractCnPhrases(text) {
  const results = []
  const re = /[\u4e00-\u9fff]+/g
  let m
  while ((m = re.exec(text)) !== null) {
    const s = m[0]
    for (let len = 2; len <= 4; len++) {
      for (let i = 0; i <= s.length - len; i++) {
        results.push(s.substring(i, i + len))
      }
    }
  }
  return results
}

/** 提取英文术语 */
function extractEnPhrases(text) {
  return (text.match(/[A-Za-z][A-Za-z0-9]{1,15}/g) || [])
}

/** 计数器 */
function countBy(arr) {
  const map = {}
  for (const item of arr) {
    map[item] = (map[item] || 0) + 1
  }
  return map
}

/** 按值降序排列，返回 [{key, count}] */
function sortedEntries(counter) {
  return Object.entries(counter)
    .sort((a, b) => b[1] - a[1])
    .map(([key, count]) => ({ key, count }))
}

/** 取 top N 的 key */
function topKeys(counter, n) {
  return sortedEntries(counter).slice(0, n).map(e => e.key)
}

// ---------------------------------------------------------------------------
// 公开函数
// ---------------------------------------------------------------------------

/**
 * 自动分类
 *
 * TODO-LLM: 可替换为调用大模型 API
 *   prompt = `请将以下新闻归类到：合作签约/战略布局/财务业绩/技术产品/人事变动/行业活动/政策关联。\n标题：${title}\n内容：${content}`
 */
export function autoClassify(item) {
  const text = (item.title || '') + ' ' + (item.content || '')

  const scores = {}
  for (const [category, keywords] of CATEGORY_RULES) {
    let hit = 0
    for (const kw of keywords) {
      if (text.includes(kw)) hit++
    }
    if (hit > 0) scores[category] = hit
  }

  if (Object.keys(scores).length === 0) {
    return '行业活动'
  }

  return Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0]
}

/**
 * 生成一句话摘要
 *
 * TODO-LLM: 可替换为调用大模型 API
 *   prompt = `请用一句话（30字以内）概括以下新闻：\n${content}`
 */
export function generateSummary(content, title = '') {
  if (title && title.length >= 10 && title.length <= 40) {
    return title
  }
  if (!content) return title || '暂无摘要'

  const sentences = content.split(/[。！？]/).filter(s => s.trim().length > 6)
  if (sentences.length === 0) {
    return content.length > 55 ? content.slice(0, 57) + '...' : content
  }

  let summary = sentences[0]
  if (sentences.length > 1 && summary.length < 35) {
    summary += '，' + sentences[1]
  }
  if (summary.length > 60) {
    summary = summary.slice(0, 57) + '...'
  }
  return summary
}

/**
 * 提取 3-5 个关键词标签
 *
 * TODO-LLM: 可替换为调用大模型 API
 *   prompt = `请从以下新闻中提取3-5个关键词标签：\n${title}\n${content}`
 */
export function extractTags(content, title = '', existingTags = []) {
  const tags = [...existingTags]
  const text = `${title} ${content}`

  const cnPhrases = extractCnPhrases(text)
  const enPhrases = extractEnPhrases(text)
  const counter = countBy([...cnPhrases, ...enPhrases])

  // 过滤停用词和已有标签
  for (const word of Object.keys(counter)) {
    if (STOP_WORDS.has(word) || tags.includes(word) || word.length < 2) {
      delete counter[word]
    }
  }

  const top = topKeys(counter, 8)
  for (const w of top) {
    if (!tags.includes(w)) tags.push(w)
    if (tags.length >= 5) break
  }

  return tags.slice(0, 5)
}

/**
 * 生成趋势分析报告
 *
 * TODO-LLM: 可替换为调用大模型 API
 *   prompt = `基于以下${newsList.length}条新闻数据，生成趋势分析报告...`
 */
export function generateTrendAnalysis(newsList) {
  const now = new Date()
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 3600 * 1000)

  const recent = newsList.filter(item => {
    const d = new Date(item.date)
    return !isNaN(d) && d >= thirtyDaysAgo
  })

  const total = recent.length

  // 分类分布
  const catDist = countBy(recent.map(n => n.category || '未分类'))
  const catSorted = sortedEntries(catDist)

  // 来源分布
  const srcDist = countBy(recent.map(n => n.source || '未知'))
  const topSources = sortedEntries(srcDist).slice(0, 5)

  // 热词
  const allText = recent.map(n => `${n.title || ''} ${n.content || ''}`).join(' ')
  const kwCounter = countBy([...extractCnPhrases(allText), ...extractEnPhrases(allText)])
  for (const w of Object.keys(kwCounter)) {
    if (STOP_WORDS.has(w)) delete kwCounter[w]
  }
  const hotKeywords = topKeys(kwCounter, 10)

  // 日期范围
  const dates = recent.map(n => n.date).filter(Boolean).sort()
  const dateStart = dates[0] || 'N/A'
  const dateEnd = dates[dates.length - 1] || 'N/A'

  // 分析文本
  const topCat = catSorted[0]
  const topCatName = topCat ? topCat.key : 'N/A'
  const topCatCount = topCat ? topCat.count : 0

  const lines = [
    `近30天共收录${total}条软通动力相关新闻（${dateStart} ~ ${dateEnd}）。`,
    `报道最集中的领域为「${topCatName}」，共${topCatCount}条，占总量的${Math.round(topCatCount / Math.max(total, 1) * 100)}%。`,
  ]

  if (catSorted.length > 1) {
    const sub = catSorted.slice(1, 3)
    const subText = sub.map(c => `「${c.key}」${c.count}条`).join('、')
    lines.push(`其次为${subText}。`)
  }

  if (hotKeywords.length > 0) {
    lines.push(`高频关键词包括：${hotKeywords.slice(0, 5).join('、')}。`)
  }

  if (topSources.length > 0) {
    lines.push(`主要信息来源：${topSources.slice(0, 3).map(s => s.key).join('、')}。`)
  }

  lines.push(
    '整体来看，软通动力近期围绕全栈智能战略持续推进，在AI基础设施、国产化计算产品、具身智能等方向布局密集，同时通过品牌焕新和战略合作拓展增长边界。',
  )

  return {
    total,
    dateRange: `${dateStart} ~ ${dateEnd}`,
    categoryDistribution: catDist,
    hotKeywords,
    topSources: topSources.map(s => ({ source: s.key, count: s.count })),
    analysisText: lines.join(''),
  }
}
