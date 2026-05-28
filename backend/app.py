import json
import os
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS

from ai_processor import (
    auto_classify,
    auto_classify_batch,
    extract_tags,
    generate_summary,
    generate_trend_analysis,
)

# Docker 部署时前端构建产物放在 static/ 目录
STATIC_DIR = os.path.join(os.path.dirname(__file__), "static")
static_exists = os.path.isdir(STATIC_DIR)

app = Flask(__name__, static_folder=STATIC_DIR if static_exists else None)
CORS(app)

DATA_FILE = os.path.join(os.path.dirname(__file__), "news_data.json")

# 默认分页参数
DEFAULT_PAGE = 1
DEFAULT_PAGE_SIZE = 10


# ---------------------------------------------------------------------------
# 数据读写
# ---------------------------------------------------------------------------

def load_news():
    with open(DATA_FILE, "r", encoding="utf-8") as f:
        data = json.load(f)
    return data["news"]


def save_news(news_list):
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump({"news": news_list}, f, ensure_ascii=False, indent=2)


# ---------------------------------------------------------------------------
# GET /api/news — 新闻列表（分页 + 分类筛选 + 关键词搜索）
# ---------------------------------------------------------------------------
@app.route("/api/news", methods=["GET"])
def get_news():
    news_list = load_news()

    # 筛选
    category = request.args.get("category")
    keyword = request.args.get("keyword")
    if category:
        news_list = [n for n in news_list if n.get("category") == category]
    if keyword:
        kw = keyword.lower()
        news_list = [
            n for n in news_list
            if kw in n.get("title", "").lower()
            or kw in n.get("summary", "").lower()
            or kw in n.get("content", "").lower()
        ]

    # 排序（按日期降序）
    news_list.sort(key=lambda n: n.get("date", ""), reverse=True)

    total = len(news_list)

    # 分页
    try:
        page = max(int(request.args.get("page", DEFAULT_PAGE)), 1)
    except (ValueError, TypeError):
        page = DEFAULT_PAGE
    try:
        page_size = max(int(request.args.get("page_size", DEFAULT_PAGE_SIZE)), 1)
    except (ValueError, TypeError):
        page_size = DEFAULT_PAGE_SIZE

    start = (page - 1) * page_size
    end = start + page_size
    paginated = news_list[start:end]

    return jsonify({
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, (total + page_size - 1) // page_size),
        "data": paginated,
    })


# ---------------------------------------------------------------------------
# GET /api/news/<id> — 单条新闻详情
# ---------------------------------------------------------------------------
@app.route("/api/news/<int:news_id>", methods=["GET"])
def get_news_detail(news_id):
    news_list = load_news()
    for item in news_list:
        if item["id"] == news_id:
            return jsonify(item)
    return jsonify({"error": "未找到该新闻"}), 404


# ---------------------------------------------------------------------------
# GET /api/news/categories — 分类列表 + 各分类数量
# ---------------------------------------------------------------------------
@app.route("/api/news/categories", methods=["GET"])
def get_categories():
    news_list = load_news()
    counter = {}
    for n in news_list:
        cat = n.get("category", "未分类")
        if cat:
            counter[cat] = counter.get(cat, 0) + 1

    categories = [
        {"name": name, "count": count}
        for name, count in sorted(counter.items(), key=lambda x: -x[1])
    ]
    return jsonify({
        "total_categories": len(categories),
        "categories": categories,
    })


# ---------------------------------------------------------------------------
# GET /api/news/stats — 新闻统计信息
# ---------------------------------------------------------------------------
@app.route("/api/news/stats", methods=["GET"])
def get_stats():
    news_list = load_news()
    trend = generate_trend_analysis(news_list)
    return jsonify(trend)


# ---------------------------------------------------------------------------
# POST /api/news — 新增新闻（自动分类、摘要、标签）
# ---------------------------------------------------------------------------
@app.route("/api/news", methods=["POST"])
def add_news():
    news_list = load_news()
    new_item = request.get_json()

    new_item["id"] = max(n["id"] for n in news_list) + 1 if news_list else 1

    # 自动补充分类、摘要、标签
    if not new_item.get("category") or new_item["category"] == "待分类":
        new_item["category"] = auto_classify(new_item)
    if not new_item.get("summary") or new_item["summary"] == "待生成":
        new_item["summary"] = generate_summary(
            new_item.get("content", ""), new_item.get("title", "")
        )
    if not new_item.get("tags"):
        new_item["tags"] = extract_tags(
            new_item.get("content", ""), new_item.get("title", "")
        )

    news_list.append(new_item)
    save_news(news_list)
    return jsonify(new_item), 201


# ---------------------------------------------------------------------------
# DELETE /api/news/<id> — 删除新闻
# ---------------------------------------------------------------------------
@app.route("/api/news/<int:news_id>", methods=["DELETE"])
def delete_news(news_id):
    news_list = load_news()
    news_list = [n for n in news_list if n["id"] != news_id]
    save_news(news_list)
    return jsonify({"message": "删除成功"})


# ---------------------------------------------------------------------------
# POST /api/news/classify — 批量重新分类所有新闻
# ---------------------------------------------------------------------------
@app.route("/api/news/classify", methods=["POST"])
def classify_all():
    news_list = load_news()
    auto_classify_batch(news_list)
    save_news(news_list)
    return jsonify({"message": f"已对 {len(news_list)} 条新闻重新分类", "data": news_list})


# ---------------------------------------------------------------------------
# POST /api/news/<id>/enrich — 对单条新闻补充分类+摘要+标签
# ---------------------------------------------------------------------------
@app.route("/api/news/<int:news_id>/enrich", methods=["POST"])
def enrich_news(news_id):
    news_list = load_news()
    for item in news_list:
        if item["id"] == news_id:
            item["category"] = auto_classify(item)
            item["summary"] = generate_summary(
                item.get("content", ""), item.get("title", "")
            )
            item["tags"] = extract_tags(
                item.get("content", ""), item.get("title", ""), item.get("tags")
            )
            save_news(news_list)
            return jsonify(item)
    return jsonify({"error": "未找到该新闻"}), 404


# ---------------------------------------------------------------------------
# 保留旧路由兼容
# ---------------------------------------------------------------------------
@app.route("/api/categories", methods=["GET"])
def get_categories_legacy():
    news_list = load_news()
    categories = sorted(
        set(n.get("category", "") for n in news_list if n.get("category"))
    )
    return jsonify(categories)


# ---------------------------------------------------------------------------
# SPA 静态文件托管（Docker 一体化部署时使用）
# ---------------------------------------------------------------------------
if static_exists:

    @app.route("/", defaults={"path": ""})
    @app.route("/<path:path>")
    def serve_spa(path):
        if path and os.path.exists(os.path.join(STATIC_DIR, path)):
            return send_from_directory(STATIC_DIR, path)
        return send_from_directory(STATIC_DIR, "index.html")


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(debug=True, host="0.0.0.0", port=port)
