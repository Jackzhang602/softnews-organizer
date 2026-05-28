# 软通新闻智能整理器 (SoftNews Organizer)

纯静态全栈新闻管理与智能分析工具。无后端，前端从本地 JSON 加载数据，在浏览器中完成所有计算。

## 技术栈

- **前端**: React 19 + Vite + Tailwind CSS + Recharts
- **数据**: 静态 JSON 文件
- **AI**: 基于规则的前端分类/摘要/标签提取（预留大模型接口）
- **部署**: Vercel 纯静态，零成本

## 本地开发

```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
```

无需启动后端，新闻数据从 `public/news_data.json` 直接加载。

## 部署到 Vercel

1. 登录 [vercel.com](https://vercel.com)，导入 GitHub 仓库
2. Framework Preset 选择 **Vite**
3. Root Directory 设为 `frontend`
4. 点击 Deploy，完成

项目根目录的 `vercel.json` 也支持从根目录直接部署（会自动 build frontend/）。

## 项目结构

```
softnews-organizer/
├── frontend/
│   ├── public/
│   │   └── news_data.json      # 新闻数据
│   ├── src/
│   │   ├── api/index.js        # 数据层（本地 JSON + 筛选/分页/统计）
│   │   ├── lib/ai.js           # AI 模块（分类/摘要/标签/趋势分析）
│   │   ├── components/         # UI 组件
│   │   ├── pages/              # 页面（首页 / 趋势分析）
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── vite.config.js
│   └── package.json
├── backend/                    # 可选：Python Flask 后端（保留备用）
├── vercel.json
└── README.md
```

## 后端（可选）

如需服务端能力（新增/删除新闻、Tavily 采集等），可继续使用 `backend/` 下的 Flask 服务：

```bash
cd backend
pip install -r requirements.txt
python app.py    # http://localhost:5000
```
