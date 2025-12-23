# ARG MYSTIQUE - 實境解謎產生器

> 打造專屬的實境解謎遊戲，讓回憶與謎題交織成獨特的禮物體驗

ARG MYSTIQUE 是一個全功能的實境解謎遊戲產生器，讓使用者可以輕鬆建立、客製化並分享專屬的解謎遊戲。透過神秘風格的介面設計，結合 NPC 對話、場景搜尋、道具收集等互動元素，創造出沉浸式的解謎體驗。

## 主要功能

### 遊戲建立者功能
- **遊戲建立系統**：完整表單介面，可設定遊戲基本資訊、任務、道具、NPC 對話等
- **PDF 任務書產生**：自動產生神秘風格 PDF，包含封面、任務卡、道具說明、解謎頁等
- **AI 輔助生成**：整合 AI 生成開場故事、任務提示、NPC 對話內容
- **遊戲管理儀表板**：查看所有建立的遊戲、分享連結、通關紀錄

### 遊戲玩家功能
- **Demo 遊戲體驗**：完整的示範遊戲，包含包裹開啟動畫、地圖選擇、NPC 對話等
- **互動式遊戲流程**：
  - NPC 分支對話系統
  - 場景搜尋互動
  - 道具收集系統
  - 解謎介面（隱形字顯示、密碼解鎖）
  - 最終驗證與結語動畫
- **進度追蹤**：自動儲存遊戲進度，支援多裝置繼續遊玩

## 技術棧

### 前端
- **Next.js 16.1.1** (App Router)
- **React 19.2.1**
- **TypeScript**
- **TailwindCSS 4**
- **Framer Motion** - 動畫效果
- **React Hook Form + Zod** - 表單驗證
- **@react-pdf/renderer** - PDF 產生

### 後端
- **Next.js API Routes**
- **Prisma 6.19.0** - ORM
- **PostgreSQL** - 資料庫
- **NextAuth.js 5.0** - 身份驗證（支援 Credentials、Google、GitHub OAuth）
- **bcryptjs** - 密碼雜湊
- **OpenAI API** - AI 內容生成

### 部署
- **Vercel** - 部署平台
- **Prisma Migrate** - 資料庫遷移

## 專案結構

```
wp-final-project/
├── app/                    # Next.js App Router
│   ├── api/               # API 路由
│   │   ├── auth/         # 身份驗證
│   │   ├── games/        # 遊戲管理
│   │   ├── npc/          # NPC 對話系統
│   │   ├── scene/        # 場景搜尋
│   │   ├── items/        # 道具收集
│   │   ├── puzzle/      # 解謎驗證
│   │   └── final/        # 最終驗證
│   ├── create/           # 遊戲建立頁面
│   ├── dashboard/        # 儀表板
│   ├── demo-game/        # Demo 遊戲頁面
│   └── play/[slug]/      # 遊戲遊玩頁面
├── components/            # React 元件
│   ├── demo-game/        # Demo 遊戲元件
│   └── MysticLayout.tsx  # 主要佈局元件
├── lib/                  # 工具函數
│   ├── pdf/             # PDF 產生相關
│   ├── prisma.ts         # Prisma Client
│   └── validation.ts     # 驗證 Schema
├── prisma/               # Prisma 設定
│   ├── schema.prisma     # 資料庫 Schema
│   ├── migrations/       # 資料庫遷移
│   └── seed.ts           # Seed 資料
└── public/               # 靜態資源
    └── images/           # 遊戲圖片資源
```

## 快速開始

### 環境需求

- Node.js 18+ 
- npm / yarn / pnpm
- PostgreSQL 資料庫

### 安裝步驟

1. **複製專案**
```bash
git clone https://github.com/Wang-YuLo/wp-final-project.git
cd wp-final-project
```

2. **安裝依賴**
```bash
npm install
```

3. **設定環境變數**

建立 `.env.local` 檔案：

```env
# 資料庫
DATABASE_URL="postgresql://user:password@localhost:5432/dbname"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"

# OAuth (選填)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
GITHUB_CLIENT_ID="your-github-client-id"
GITHUB_CLIENT_SECRET="your-github-client-secret"

# OpenAI API (選填，用於 AI 生成功能)
OPENAI_API_KEY="your-openai-api-key"
```

4. **設定資料庫**

```bash
# 執行資料庫遷移
npx prisma migrate deploy

# 產生 Prisma Client
npx prisma generate

# (選填) 載入 Seed 資料
npm run prisma:seed
```

5. **啟動開發伺服器**

```bash
npm run dev
```

開啟 [http://localhost:3000](http://localhost:3000) 查看結果。

## 使用說明

### 建立遊戲

1. 前往 `/create` 頁面
2. 填寫遊戲基本資訊（受贈者名字、開場故事、結語訊息）
3. 設定三個任務（任務名稱、地點、描述、提示、答案）
4. 設定 NPC 對話（對話分支樹、正確路徑）
5. 設定三個道具（題目卡、提示卡、特殊道具）
6. 設定解謎資訊（最終密碼、解謎提示）
7. 使用 AI 預覽功能即時查看生成內容
8. 產生 PDF 任務書並分享連結

### 遊玩遊戲

1. 透過分享連結進入 `/play/[slug]` 頁面
2. 依序完成三個任務：
   - **任務一**：與 NPC 進行正確對話
   - **任務二**：在場景中搜尋正確區域
   - **任務三**：完成指定互動
3. 收集三個道具
4. 使用道具進行解謎
5. 輸入最終密碼完成遊戲

### Demo 遊戲

前往 `/demo-game` 體驗完整的示範遊戲，包含：
- 包裹開啟動畫
- 地圖選擇介面
- NPC 對話系統
- 場景搜尋互動
- 道具收集
- 解謎介面
- 最終驗證

## 資料庫 Schema

主要資料模型：

- **User** - 使用者帳號
- **Game** - 遊戲方案
- **Task** - 任務設定（三個主要任務）
- **Item** - 道具設定（三個道具）
- **NPC** - NPC 對話設定
- **GameProgress** - 玩家遊戲進度
- **Submission** - 答案提交紀錄

詳細 Schema 請參考 `prisma/schema.prisma`。

## 開發指令

```bash
# 開發模式
npm run dev

# 建置生產版本
npm run build

# 啟動生產伺服器
npm start

# 執行 Lint
npm run lint

# Prisma 相關
npx prisma studio          # 開啟 Prisma Studio
npx prisma migrate dev     # 建立新的遷移
npx prisma migrate deploy  # 執行遷移（生產環境）
npx prisma generate        # 產生 Prisma Client
```

## 部署

### Vercel 部署

1. 將專案推送到 GitHub
2. 在 Vercel 中匯入專案
3. 設定環境變數
4. 部署完成後，Vercel 會自動執行 `prisma migrate deploy` 和 `next build`

### 環境變數設定

在 Vercel 專案設定中新增以下環境變數：

- `DATABASE_URL`
- `NEXTAUTH_URL` (生產環境 URL)
- `NEXTAUTH_SECRET`
- OAuth 相關變數（如使用）
- `OPENAI_API_KEY`（如使用 AI 功能）

---

**ARG MYSTIQUE** - 讓每個謎題都成為獨特的回憶
