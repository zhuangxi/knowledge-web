# 前端知识库 · Knowledge Map Web

基于 Vue 3 的前端知识库，对接 `knowledge-map-server` 后端接口。

## 技术栈

- **Vue 3**（Composition API + `<script setup>`）
- **Vite 6**
- **TypeScript**
- **Vue Router 4** / **Pinia**
- **Tailwind CSS 4**
- **Axios** / **marked**（Markdown 渲染）

## 快速开始

```bash
npm install
npm run dev        # http://localhost:5173
```

开发环境通过 Vite 代理将 `/api` 转发到后端 `http://localhost:3000`，需先启动后端：

```bash
cd ../knowledge-map-server && npm run dev
```

## 构建

```bash
npm run build      # 产物输出到 dist/
npm run preview    # 预览构建产物
```

## 页面结构

| 路由 | 说明 |
| --- | --- |
| `/` | 主页（左右结构）：左侧分类树，右侧知识点详情 + 面试题 |
| `/subcategory/:code` | 同上，深链接到指定知识点 |
| `/map` | 交互式知识图谱 |
| `/questions` | 面试题库：搜索、按分类筛选 |
| `/admin` | 后台管理：分类 / 知识点 / 面试题增删改 |

## 目录结构

```
src/
├── api/          # 类型定义 + axios 封装
├── stores/       # Pinia 状态（全量数据 + 索引）
├── router/       # 路由
├── utils/        # markdown 渲染、分类元信息
├── components/   # 通用组件
└── views/        # 页面
```
