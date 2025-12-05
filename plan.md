# Final Project – Midterm Plan

## Deploy Link
https://wp-final-project-psi.vercel.app/

## 1. 本次 Prototype 已完成

- **基本頁面架構**
  - Next.js App Router 架構
  - 首頁、登入、註冊、儀表板、建立遊戲、Demo 遊戲頁面
  - 神秘風格 UI 設計（TailwindCSS 深色主題）

- **使用者認證系統**
  - NextAuth v5 認證框架（Credentials Provider）
  - 註冊/登入 API
  - 保護路由機制

- **資料庫設計與串接**
  - Prisma Schema 設計（User, Game, Task, Item, NPC, GameProgress, Submission）
  - PostgreSQL 資料庫串接
  - Seed 資料（測試使用者與 demo 遊戲）

- **Demo 遊戲基礎功能**
  - 包裹開啟動畫（Framer Motion）
  - 地圖選擇介面
  - 遊戲進度管理 API

- **遊戲進行 API（後端）**
  - NPC 對話系統 API（/api/npc/dialogue）
  - 場景搜尋 API（/api/scene/search）
  - 道具收集 API（/api/items/collect）
  - 道具查詢 API（/api/items）
  - 解謎驗證 API（/api/puzzle/solve）
  - 最終密碼驗證 API（/api/final/verify）
  - 遊戲資訊 API（/api/games/[slug]）
  - 工具函數（密碼正規化、座標判斷、對話路徑驗證）

## 2. 最終版本預計完成項目

- **完整的使用者流程**
  - 遊戲建立者：登入 → 建立解謎方案 → 設定任務/道具/NPC → AI 預覽 → 產出 PDF → 分享玩法連結
  - 遊戲玩家：收到 PDF → 掃描 QR Code → 完成任務 → 收集道具 → 解謎 → 輸入最終密碼 → 成功顯示結語動畫

- **遊戲產生器系統（/create 頁面）**
  - 完整表單：基本資訊、地點設定、任務設定、NPC 對話設定、道具設定、解謎設定
  - AI 預覽面板（右側即時預覽開場故事、任務提示、NPC 對話）
  - AI 生成功能：即時文案產生、多層提示生成、NPC 對話內容生成、解謎邏輯生成

- **PDF 產生器**
  - React-PDF 生成神秘風格任務冊
  - 內容包含：封面、任務卡（三頁）、道具說明頁（三頁）、解謎頁、結語頁、QR Code

- **遊玩驗證頁（/play/[slug]）**
  - 任務階段：三個任務依序解鎖、NPC 對話系統、場景搜尋、道具收集
  - 解謎階段：使用道具解謎、輸入最終密碼
  - 驗證機制：各階段答案驗證、失敗提示
  - 最終階段：結語動畫

- **儀表板（Dashboard）**
  - 顯示使用者已建立的解謎方案列表
  - 功能：查看 PDF、查看分享連結、查看通關紀錄、編輯遊戲設定、刪除

- **資料庫完整串接**
  - 所有 API 與資料庫完整整合
  - 遊戲進度追蹤、Submission 記錄

## 3. 預期開發進度

### 階段一：專案基礎架構與認證系統 ✅ **已完成**
- Next.js 專案架構建立
- 登入/註冊系統
- Prisma 資料庫設計與串接
- 基本頁面架構（首頁、登入、註冊、儀表板）
- 神秘風格 UI 設計

### 階段二：Demo 遊戲後端 API ✅ **已完成**
- 遊戲管理 API（/api/games）
- 遊戲進度管理 API（/api/game-progress）
- NPC 對話系統 API（/api/npc/dialogue）
- 場景搜尋 API（/api/scene/search）
- 道具收集與查詢 API（/api/items）
- 解謎驗證 API（/api/puzzle/solve）
- 最終密碼驗證 API（/api/final/verify）
- 工具函數開發

### 階段三：Demo 遊戲前端 UI ✅ **基礎功能已完成**
- ✅ 包裹開啟動畫
- ✅ 地圖選擇介面
- ⏳ NPC 對話系統 UI（待開發）
- ⏳ 場景搜尋互動介面（待開發）
- ⏳ 道具收集系統 UI（待開發）
- ⏳ 解謎介面（待開發）
- ⏳ 置物櫃密碼驗證介面（待開發）
- ⏳ 結語動畫（待開發）

**說明**：基礎UI功能（包裹動畫、地圖選擇）已完成，遊戲互動功能（NPC對話、場景搜尋、道具收集、解謎等）待開發

### 階段四：PDF 產生器開發 ⏳ **待開始**
- PDF 產生 API 開發
- React-PDF 基礎架構
- 封面、任務卡、道具說明頁、解謎頁、結語頁模板
- QR Code 整合
- PDF 預覽與下載功能
- PDF 樣式優化

### 階段五：遊戲產生器系統 ⏳ **待開始**
- 遊戲建立表單（基本資訊、地點、任務、NPC、道具設定）
- AI 預覽面板與生成功能
- 任務、道具、NPC 管理 API
- AI 生成 API（即時預覽、離線生成）
- 遊戲編輯與管理功能

### 階段六：優化、部署與文件 ⏳ **待開始**
- API 效能優化與錯誤處理
- 前端可用性改善（mobile 優化）
- Vercel 部署與環境變數設定
- CI/CD 流程建立
- README、簡報、操作影片
- 使用者體驗優化

---

### 目前進度總結
- ✅ **階段一完成**：專案基礎架構與認證系統
- ✅ **階段二完成**：Demo 遊戲後端 API
- ✅ **階段三基礎功能完成**：Demo 遊戲前端基礎UI（包裹動畫、地圖選擇）
- ⏳ **階段三互動功能待開發**：NPC對話、場景搜尋、道具收集、解謎等遊戲互動UI
- ⏳ **階段四待開始**：PDF 產生器開發
- ⏳ **階段五待開始**：遊戲產生器系統
- ⏳ **階段六待開始**：優化、部署與文件
