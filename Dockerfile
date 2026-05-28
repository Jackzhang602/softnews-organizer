# ============================================================
#  阶段 1：构建前端
# ============================================================
FROM node:22-alpine AS frontend-build

WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# ============================================================
#  阶段 2：运行后端 + 前端静态文件
# ============================================================
FROM python:3.11-slim

WORKDIR /app

# 安装 Python 依赖
COPY backend/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# 拷贝后端代码
COPY backend/app.py .
COPY backend/ai_processor.py .
COPY backend/news_data.json .

# 从阶段 1 拷贝前端构建产物
COPY --from=frontend-build /app/frontend/dist ./static

# 让 Flask 托管前端静态文件
# app.py 会检测 static/ 目录并自动服务

ENV PORT=5000
EXPOSE 5000

CMD ["gunicorn", "app:app", "--bind", "0.0.0.0:5000", "--workers", "2"]
