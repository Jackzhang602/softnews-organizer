"""
软通动力新闻采集脚本
使用 Tavily Search API 搜索"软通动力"相关新闻，保存为 news_data.json

使用方式:
  1. pip install tavily-python
  2. 设置环境变量: export TAVILY_API_KEY="your-api-key"
  3. python fetch_news.py
"""

import json
import os
import time
from datetime import datetime, timedelta

try:
    from tavily import TavilyClient
except ImportError:
    print("请先安装 tavily-python: pip install tavily-python")
    exit(1)

DATA_FILE = os.path.join(os.path.dirname(__file__), "news_data.json")

# 多角度搜索关键词，确保覆盖面
SEARCH_QUERIES = [
    "软通动力 最新新闻 2026",
    "软通动力 301236 公告 2026",
    "软通动力 软通数智 华为 合作 2026",
    "软通动力 软通华方 中标 项目 2026",
    "软通动力 软通天擎 具身智能 机器人 2026",
    "软通动力 软通国际 MWC 海外 2026",
    "软通动力 年报 营收 利润 2026",
    "软通动力 机械革命 恒悦 昇腾 2026",
]


def fetch_news():
    api_key = os.environ.get("TAVILY_API_KEY")
    if not api_key:
        print("错误: 请设置环境变量 TAVILY_API_KEY")
        print("  export TAVILY_API_KEY='your-key'")
        exit(1)

    client = TavilyClient(api_key=api_key)
    all_results = []
    seen_urls = set()

    for query in SEARCH_QUERIES:
        print(f"搜索: {query}")
        try:
            response = client.search(
                query=query,
                topic="news",
                days=30,
                max_results=5,
                include_raw_content=False,
            )
            for item in response.get("results", []):
                url = item.get("url", "")
                if url in seen_urls:
                    continue
                seen_urls.add(url)
                all_results.append({
                    "title": item.get("title", ""),
                    "url": url,
                    "content": item.get("content", "")[:300],
                    "source": _extract_source(item.get("url", "")),
                    "date": _extract_date(item),
                })
            time.sleep(1)  # 避免请求过快
        except Exception as e:
            print(f"  搜索失败: {e}")

    # 整理为最终格式
    news_list = []
    for i, item in enumerate(all_results, 1):
        news_list.append({
            "id": i,
            "title": item["title"],
            "source": item["source"],
            "url": item["url"],
            "date": item["date"],
            "content": item["content"],
            "category": "待分类",
            "summary": "待生成",
            "tags": [],
        })

    output = {"news": news_list}
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(output, f, ensure_ascii=False, indent=2)

    print(f"\n采集完成，共 {len(news_list)} 条新闻，已保存到 {DATA_FILE}")


def _extract_source(url):
    """从 URL 提取来源网站名"""
    from urllib.parse import urlparse
    domain = urlparse(url).netloc
    domain = domain.replace("www.", "")
    source_map = {
        "isoftstone.com": "软通动力官网",
        "prnasia.com": "美通社",
        "sina.com.cn": "新浪财经",
        "finance.sina.com.cn": "新浪财经",
        "eastmoney.com": "东方财富",
        "stcn.com": "证券时报",
        "cls.cn": "财联社",
        "sohu.com": "搜狐",
        "q.stock.sohu.com": "搜狐证券",
        "donews.com": "DoNews",
        "10jqka.com.cn": "同花顺",
        "jiemian.com": "界面新闻",
        "cnr.cn": "央广网",
        "qq.com": "腾讯新闻",
        "36kr.com": "36氪",
        "e.huawei.com": "华为官网",
        "hexun.com": "和讯网",
        "21jingji.com": "21经济网",
        "xueqiu.com": "雪球",
        "cls.cn": "财联社",
    }
    for key, value in source_map.items():
        if key in domain:
            return value
    return domain.split(".")[0].title()


def _extract_date(item):
    """从搜索结果中提取日期"""
    published = item.get("published_date", "")
    if published:
        return published[:10]
    return datetime.now().strftime("%Y-%m-%d")


if __name__ == "__main__":
    fetch_news()
