"""
软通新闻智能处理模块

基于规则实现的新闻分析功能，包含：
- auto_classify:        自动分类
- generate_summary:     生成一句话摘要
- extract_tags:         提取关键词标签
- generate_trend_analysis: 生成趋势分析报告

TODO: 未来可替换为调用大模型 API（如 OpenAI / Claude / 通义千问）。
      每个函数内部已标注 LLM 接入点，只需替换对应实现即可。
"""

import re
from collections import Counter
from datetime import datetime, timedelta

# ---------------------------------------------------------------------------
# 分类规则：每条规则 = (类别名, 关键词列表)
# 匹配逻辑：对 title + content 拼接文本做子串匹配，命中最多的类别胜出；
#           多个类别命中数相同时按列表顺序取先；全部未命中归入"行业活动"。
# ---------------------------------------------------------------------------
CATEGORY_RULES = [
    ("合作签约", [
        "战略合作", "合作", "签约", "携手", "联合发布", "达成合作",
        "合作伙伴", "生态伙伴", "协议", "联手",
    ]),
    ("战略布局", [
        "战略", "布局", "出海", "海外", "国际化", "转型", "升级",
        "新品牌", "品牌焕新", "品牌发布", "智能制造基地", "总部",
        "基建", "投用", "竣工",
    ]),
    ("财务业绩", [
        "营收", "利润", "财报", "年报", "一季报", "半年报", "三季报",
        "净利润", "营业收入", "同比增长", "增长", "减持", "套现",
        "股东", "增持", "担保", "股份",
    ]),
    ("技术产品", [
        "发布", "新品", "产品", "解决方案", "平台", "工作站", "服务器",
        "台式机", "笔记本", "机器人", "AI", "智能", "算力",
        "昇腾", "鲲鹏", "GPU", "芯片", "具身智能", "大模型",
        "FunAI", "天曜", "超锐",
    ]),
    ("人事变动", [
        "任命", "离职", "辞任", "就任", "履新", "人事", "董事长",
        "CEO", "高管", "管理层变动",
    ]),
    ("行业活动", [
        "论坛", "大会", "峰会", "展会", "展览", "MWC", "博览会",
        "走进", "座谈", "交流", "分享", "演讲", "致辞",
        "揭牌", "参观",
    ]),
    ("政策关联", [
        "工信部", "国家", "政府", "政策", "信创", "国产化", "自主可控",
        "中直机关", "全国人大", "赛宝", "中试",
    ]),
]

# ---------------------------------------------------------------------------
# 关键词提取用的停用词
# ---------------------------------------------------------------------------
STOP_WORDS = frozenset([
    "的", "了", "在", "是", "和", "与", "及", "等", "中", "为",
    "对", "以", "将", "从", "到", "上", "下", "个", "一", "不",
    "也", "被", "有", "这", "那", "其", "之", "已", "或", "更",
    "由", "于", "着", "该", "并", "向", "可", "能", "要", "会",
    "让", "据", "称", "年", "月", "日", "公司", "集团", "股份",
    "通过", "实现", "进行", "成为", "作为", "覆盖", "进一步",
    "超过", "预计", "标志着", "提升", "推动", "助力", "加速",
    "有限公司", "信息技术", "有限", "股份有限",
])


def auto_classify(news_item):
    """
    对单条新闻自动分类。

    参数:
        news_item: dict, 至少包含 title 和 content 字段

    返回:
        str: 类别名称

    TODO-L LM 接入点:
        prompt = f"请将以下新闻归类到：合作签约/战略布局/财务业绩/技术产品/人事变动/行业活动/政策关联。\n标题：{title}\n内容：{content}"
        response = llm_client.chat(prompt)
        return parse_category(response)
    """
    text = (news_item.get("title", "") + " " + news_item.get("content", "")).lower()

    scores = {}
    for category, keywords in CATEGORY_RULES:
        hit = sum(1 for kw in keywords if kw in text)
        if hit > 0:
            scores[category] = hit

    if not scores:
        # 尝试通过 source 判断
        source = news_item.get("source", "")
        if "公告" in source or "证监会" in source:
            return "财务业绩"
        return "行业活动"

    return max(scores, key=scores.get)


def auto_classify_batch(news_list):
    """
    批量分类，返回更新后的列表（原地修改 category 字段）。
    """
    for item in news_list:
        item["category"] = auto_classify(item)
    return news_list


def generate_summary(content, title=""):
    """
    为新闻正文生成一句话摘要（30-60字）。

    策略：
      1. 如果 title 本身就是好的概括（<=40字），直接用 title
      2. 否则取正文前 1-2 个句子，截断到合理长度

    TODO-L LM 接入点:
        prompt = f"请用一句话（30字以内）概括以下新闻：\n{content}"
        response = llm_client.chat(prompt)
        return response.strip()
    """
    # 如果 title 足够简洁，直接作为摘要
    if title and 10 <= len(title) <= 40:
        return title

    if not content:
        return title or "暂无摘要"

    # 按中文句号/感叹号/问号分句
    sentences = re.split(r"[。！？]", content)
    sentences = [s.strip() for s in sentences if len(s.strip()) > 6]

    if not sentences:
        return (content[:55] + "...") if len(content) > 55 else content

    # 取前两句拼接
    summary = sentences[0]
    if len(sentences) > 1 and len(summary) < 35:
        summary += "，" + sentences[1]

    # 截断
    if len(summary) > 60:
        summary = summary[:57] + "..."

    return summary


def extract_tags(content, title="", existing_tags=None):
    """
    从新闻内容中提取 3-5 个关键词标签。

    策略：
      1. 合并已有标签
      2. 用正则提取中文词组（2-4字）+ 英文词组
      3. 按词频排序，过滤停用词
      4. 取 top 5

    TODO-L LM 接入点:
        prompt = f"请从以下新闻中提取3-5个关键词标签：\n{title}\n{content}"
        response = llm_client.chat(prompt)
        return parse_tags(response)
    """
    tags = list(existing_tags) if existing_tags else []
    text = f"{title} {content}"

    # 提取高频中文片段（2-4字）
    cn_phrases = re.findall(r"[\u4e00-\u9fff]{2,4}", text)
    # 提取英文术语
    en_phrases = re.findall(r"[A-Za-z][A-Za-z0-9]{1,15}", text)

    counter = Counter(cn_phrases + en_phrases)

    # 过滤停用词和已有标签
    for word in list(counter.keys()):
        if word in STOP_WORDS or word in tags or len(word) < 2:
            del counter[word]

    # 按频率取 top，补充到 5 个
    top_words = [w for w, _ in counter.most_common(8)]
    for w in top_words:
        if w not in tags:
            tags.append(w)
        if len(tags) >= 5:
            break

    return tags[:5]


def generate_trend_analysis(news_list):
    """
    生成近 30 天新闻趋势分析文本。

    返回:
        dict: {
            "total": 总数,
            "date_range": "起始日期 ~ 结束日期",
            "category_distribution": {类别: 数量},
            "weekly_counts": {周标签: 数量},
            "hot_keywords": [top 10 热词],
            "analysis_text": "趋势分析段落",
        }

    TODO-L LM 接入点:
        prompt = f"基于以下{len(news_list)}条新闻数据，生成一份近30天的趋势分析报告..."
        response = llm_client.chat(prompt)
        return parse_analysis(response)
    """
    today = datetime.now()
    thirty_days_ago = today - timedelta(days=30)

    # 按日期过滤
    recent = []
    for item in news_list:
        try:
            d = datetime.strptime(item.get("date", ""), "%Y-%m-%d")
            if d >= thirty_days_ago:
                recent.append(item)
        except ValueError:
            continue

    total = len(recent)

    # 分类分布
    cat_dist = Counter(item.get("category", "未分类") for item in recent)

    # 按周统计
    weekly = Counter()
    for item in recent:
        try:
            d = datetime.strptime(item.get("date", ""), "%Y-%m-%d")
            week_label = f"第{d.isocalendar()[1]}周"
            weekly[week_label] += 1
        except ValueError:
            pass

    # 热词提取
    all_text = " ".join(
        item.get("title", "") + " " + item.get("content", "")
        for item in recent
    )
    cn_phrases = re.findall(r"[\u4e00-\u9fff]{2,4}", all_text)
    en_phrases = re.findall(r"[A-Za-z][A-Za-z0-9]{2,15}", all_text)
    kw_counter = Counter(cn_phrases + en_phrases)
    for w in list(kw_counter.keys()):
        if w in STOP_WORDS:
            del kw_counter[w]
    hot_keywords = [w for w, _ in kw_counter.most_common(10)]

    # 来源分布
    source_dist = Counter(item.get("source", "未知") for item in recent)
    top_sources = source_dist.most_common(5)

    # 生成分析文本
    date_start = min(
        (item.get("date", "") for item in recent), default="N/A"
    )
    date_end = max(
        (item.get("date", "") for item in recent), default="N/A"
    )

    top_cat = cat_dist.most_common(1)
    top_cat_name = top_cat[0][0] if top_cat else "N/A"
    top_cat_count = top_cat[0][1] if top_cat else 0

    lines = [
        f"近30天共收录{total}条软通动力相关新闻（{date_start} ~ {date_end}）。",
        f"报道最集中的领域为「{top_cat_name}」，共{top_cat_count}条，"
        f"占总量的{round(top_cat_count / max(total, 1) * 100)}%。",
    ]

    if len(cat_dist) > 1:
        sub = cat_dist.most_common(3)[1:]
        sub_text = "、".join(f"「{c}」{n}条" for c, n in sub)
        lines.append(f"其次为{sub_text}。")

    if hot_keywords[:3]:
        lines.append(f"高频关键词包括：{'、'.join(hot_keywords[:5])}。")

    if top_sources[:3]:
        src_text = "、".join(s for s, _ in top_sources[:3])
        lines.append(f"主要信息来源：{src_text}。")

    lines.append(
        "整体来看，软通动力近期围绕全栈智能战略持续推进，"
        "在AI基础设施、国产化计算产品、具身智能等方向布局密集，"
        "同时通过品牌焕新和战略合作拓展增长边界。"
    )

    return {
        "total": total,
        "date_range": f"{date_start} ~ {date_end}",
        "category_distribution": dict(cat_dist),
        "weekly_counts": dict(weekly),
        "hot_keywords": hot_keywords,
        "top_sources": [{"source": s, "count": c} for s, c in top_sources],
        "analysis_text": "".join(lines),
    }
