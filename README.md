# Asset Manager - 个人资产管理工具

管理你的硬件、服务器、AI 订阅、软件订阅、电话卡等所有数字资产。

## 功能特性

- ✅ **资产清单管理** - 记录所有资产的详细信息、状态和位置
- ✅ **订阅追踪** - 自动追踪订阅到期日，避免忘记取消
- ✅ **成本统计** - 可视化月度/年度支出趋势
- ✅ **提醒系统** - 订阅续费、保修到期等提醒
- ✅ **多类型支持** - 硬件、云服务、SaaS、电话卡等
- ✅ **数据导出** - 随时导出你的数据

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | React + TypeScript + Vite |
| UI | Tailwind CSS + shadcn/ui |
| 状态管理 | Zustand |
| 图表 | Recharts |
| 后端 | Supabase (PostgreSQL + Auth + Realtime) |
| 部署 | Vercel |

## 快速开始

### 1. 设置 Supabase

1. 访问 [supabase.com](https://supabase.com) 创建新项目
2. 进入 SQL Editor，运行 `supabase/migrations/001_initial_schema.sql`
3. 在 Project Settings → API 获取：
   - Project URL
   - anon/public key

### 2. 配置环境变量

```bash
cd apps/web
cp .env.example .env
```

编辑 `.env` 文件：

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. 安装依赖

```bash
# 在项目根目录
npm install
```

### 4. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

## 部署到 Vercel

### 方法 1: Vercel CLI

```bash
npm install -g vercel
vercel login
vercel --prod
```

### 方法 2: GitHub + Vercel Dashboard

1. 推送代码到 GitHub
2. 在 Vercel dashboard 导入项目
3. 添加环境变量 `VITE_SUPABASE_URL` 和 `VITE_SUPABASE_ANON_KEY`
4. 点击 Deploy

## 项目结构

```
asset-manager/
├── apps/
│   ├── web/              # React 前端应用
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── layouts/
│   │   │   ├── lib/
│   │   │   ├── pages/
│   │   │   ├── providers/
│   │   │   └── App.tsx
│   │   └── .env.example
│   └── api/              # Vercel Serverless 函数 (后续扩展)
├── packages/
│   └── database/         # 共享数据库类型
├── supabase/
│   └── migrations/       # 数据库迁移文件
├── package.json
└── README.md
```

## 数据库 Schema

主要表：

- `categories` - 资产分类
- `locations` - 存放位置
- `assets` - 资产主表
- `costs` - 成本记录
- `reminders` - 提醒事项
- `attachments` - 附件/凭证

详见 `supabase/migrations/001_initial_schema.sql`

## 后续开发计划

- [ ] 资产 CRUD 完整功能
- [ ] 批量导入/导出
- [ ] 邮件/推送通知
- [ ] 移动端 App (React Native)
- [ ] 浏览器扩展 (快速保存订阅信息)
- [ ] 多用户/家庭共享
- [ ] API 集成 (自动同步订阅状态)

## License

MIT
