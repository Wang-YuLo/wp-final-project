# Demo 遊戲互動頁面合併指引

## 📋 概述

本文件說明如何將 Demo 遊戲互動頁面與專案其他部分進行整合。本次實作完成了一個完整的 Demo 遊戲互動頁面，包含開場動畫、場景選擇、各場景頁面、解謎系統和結語動畫。

## 📁 檔案結構

### 新增檔案

```
wp-final-project-master/
├── lib/
│   └── demo-game-storage.ts          # 遊戲進度管理工具（localStorage）
├── components/
│   └── demo-game/
│       ├── OpeningScene.tsx          # 開場場景（包裹開啟動畫）
│       ├── MapScene.tsx              # 場景選擇頁面
│       ├── SchoolScene.tsx           # 學校場景（NPC對話、場景搜尋）
│       ├── BreakfastScene.tsx        # 早餐店場景
│       ├── MRTScene.tsx              # 捷運站場景（置物櫃密碼驗證）
│       ├── PuzzleScene.tsx           # 解謎場景
│       └── EndingScene.tsx           # 結語動畫場景
└── app/
    └── demo-game/
        └── page.tsx                  # Demo 遊戲主頁面（已重寫）
```

### 修改檔案

```
wp-final-project-master/
└── app/
    └── globals.css                   # 新增所有場景的 CSS 樣式
```

## 🔧 技術架構

### 遊戲進度管理

- **檔案**：`lib/demo-game-storage.ts`
- **功能**：使用 localStorage 儲存遊戲進度
- **資料結構**：
  ```typescript
  interface DemoGameProgress {
    phase: 'opening' | 'map' | 'school' | 'breakfast' | 'mrt' | 'puzzle' | 'ending'
    tasksCompleted: {
      task1: boolean  // 與老師對話
      task2: boolean  // 場景搜尋
      task3: boolean  // 買早餐給同學
    }
    collectedItems: {
      item1: boolean  // 題目卡
      item2: boolean  // 提示卡
      item3: boolean  // NaOH 液體
      breakfast: boolean  // 早餐（購買後獲得，交給女同學後消失）
      cistercianCode: boolean  // 天主教密碼圖片（場景搜尋找到）
      cistercianSystem: boolean  // 天主教密碼_system圖片（場景搜尋找到）
    }
    conversationState?: {
      currentStep: number
      path: string[]
    }
    breakfastTaskTriggered?: boolean  // 早餐店任務是否已觸發（與女同學對話後）
    schoolNPCsAppeared?: NPCType[]  // 學校場景已出場的人物（按出場順序）
    puzzleSolved: boolean
    finalPasswordEntered: boolean
  }
  ```
- **未來遷移**：當後端 API 準備好時，可以將 `localStorage` 操作改為呼叫 `/api/game-progress` API

### 場景切換系統

- **主頁面**：`app/demo-game/page.tsx`
- **轉場動畫**：使用 Framer Motion 的 `AnimatePresence` 實現淡出淡入效果
- **階段管理**：透過 `phase` 狀態控制當前顯示的場景

### 各場景說明

1. **OpeningScene**：開場動畫
   - 包裹開啟動畫
   - 制服和信封展示
   - 信紙內容展示

2. **MapScene**：場景選擇
   - 顯示三個地點（學校、早餐店、捷運站）
   - 根據遊戲進度解鎖/鎖定地點
   - 道具查看器：可查看已收集的道具
   - 重置遊戲進度功能
   - 解謎按鈕：當收集到題目卡和 NaOH 時顯示

3. **SchoolScene**：學校場景
   - NPC 對話系統（分支對話樹）
     - 老師：對話正確可獲得題目卡
     - 女同學：對話可觸發買早餐任務，完成後獲得 NaOH
     - 男同學：簡單寒暄，不觸發任務
   - NPC 隨機出場但持續顯示
   - 場景搜尋互動：可找到天主教密碼圖片和天主教密碼系統圖片
   - 任務完成判斷

4. **BreakfastScene**：早餐店場景
   - 購買早餐互動
   - 任務完成後獲得道具

5. **MRTScene**：捷運站場景
   - 多階段場景切換：
     - 階段1：捷運站背景（點擊右邊 80-100% 區域進入置物櫃）
     - 階段2：置物櫃背景（點擊中間機台部分進入數字鍵盤）
     - 階段3：數字鍵盤輸入密碼
   - 點擊中間區域顯示提示文字
   - 數字鍵盤：0-9 數字輸入，刪除、清除、確認功能
   - 錯誤訊息顯示在按鍵 0 旁邊
   - 最終階段

6. **PuzzleScene**：解謎場景
   - 道具展示：同時顯示所有已收集的道具
   - 拖放系統：只有 NaOH 可以拖動
   - 將 NaOH 拖到題目卡上：題目卡上淡入天主教密碼_1234 圖片
   - 將 NaOH 拖到其他道具上：顯示「啊，溼掉了……」提示
   - 題目卡顯示為白色方形，覆蓋天主教密碼圖片

7. **EndingScene**：結語動畫
   - 成功動畫
   - 重新開始功能

## 🎨 樣式說明

所有場景樣式都定義在 `app/globals.css` 中，採用以下命名規範：

- `.opening-scene__*`：開場場景樣式
- `.map-scene__*`：地圖場景樣式
- `.school-scene__*`：學校場景樣式
- `.breakfast-scene__*`：早餐店場景樣式
- `.mrt-scene__*`：捷運站場景樣式
- `.puzzle-scene__*`：解謎場景樣式
- `.ending-scene__*`：結語場景樣式

## 🔗 與其他部分的整合

### 與 MysticLayout 的整合

- Demo 遊戲頁面會顯示在 `MysticLayout` 的 `mystic-content` 區域
- 開場動畫獨立運作，不依賴 `MysticLayout` 的禮物盒
- `MysticLayout` 的禮物盒只在首頁（`/`）顯示，不會在 `/demo-game` 頁面顯示

### 與後端 API 的整合（未來）

目前遊戲進度儲存在 localStorage，未來可以改為使用後端 API：

1. **讀取進度**：
   ```typescript
   // 目前
   const progress = getGameProgress()
   
   // 未來改為
   const response = await fetch(`/api/game-progress?gameId=${gameId}&sessionId=${sessionId}`)
   const progress = await response.json()
   ```

2. **儲存進度**：
   ```typescript
   // 目前
   saveGameProgress(progress)
   
   // 未來改為
   await fetch(`/api/game-progress/${progressId}`, {
     method: 'PATCH',
     body: JSON.stringify(updates)
   })
   ```

### 圖片資源

所有圖片都在 `images/` 資料夾內，使用 Next.js 的 `Image` 元件載入：

- `包裹_未拆.png`、`包裹_拆繩.png`
- `道具_制服.png`、`道具_信封.png`、`道具_NaOH.png`、`道具_三明治.png`、`道具_提示卡.png`
- `場景_學校.png`、`場景_早餐店.png`、`場景_捷運站.png`
- `背景_教室.png`、`背景_早餐店.png`、`背景_捷運站.png`、`背景_置物櫃.png`
- `學校_老師.png`、`學校_男同學.png`、`學校_女同學.png`
- `天主教密碼.png`、`天主教密碼_system.jpg`、`天主教密碼_1234.png`

## 🚀 部署注意事項

1. **圖片路徑**：所有圖片路徑使用 `/images/` 開頭，需確保圖片放在 `public/images/` 資料夾
   - ⚠️ **重要**：目前圖片在根目錄的 `images/` 資料夾，需要**手動移動**到 `public/images/` 資料夾
   - 或者建立符號連結：`ln -s ../images public/images`（僅適用於 Unix/Linux/Mac）
2. **localStorage**：目前使用 localStorage，在伺服器端渲染時需要注意處理
3. **動畫效能**：Framer Motion 動畫在生產環境中效能良好，但建議測試不同裝置的表現

## 📝 使用說明

### 開發模式

```bash
npm run dev
```

訪問 `http://localhost:3000/demo-game` 查看 Demo 遊戲頁面。

### 遊戲流程

1. 進入頁面後，顯示包裹開啟動畫
2. 點擊未拆包裹後，包裹淡出，拆繩包裹淡入並發光
3. 點擊拆繩包裹後，顯示制服和信封
4. 點擊信封後，顯示信紙內容（含隱晦提示）
5. 點擊信紙後，進入場景選擇
6. 選擇場景進行任務（不需依序完成）：
   - **學校**：與 NPC 對話獲得題目卡、場景搜尋找到天主教密碼圖片
   - **早餐店**：購買早餐（需先觸發任務）
   - **學校**：將早餐交給女同學獲得 NaOH
7. 收集到題目卡和 NaOH 後，地圖上出現「前往解謎」按鈕
8. 進入解謎階段：將 NaOH 拖到題目卡上，顯示天主教密碼_1234 圖片
9. 前往捷運站：點擊右邊置物櫃區域 → 點擊中間機台 → 輸入密碼（1234）
10. 成功後顯示結語動畫

## 🔄 後續整合建議

### 與後端 API 整合

1. 修改 `lib/demo-game-storage.ts`，將 localStorage 操作改為 API 呼叫
2. 使用 `playerSessionId` 來識別玩家（可以從 cookie 或 session 取得）
3. 確保 API 路由 `/api/game-progress` 已實作

### 與遊戲產生器整合

1. 將 Demo 遊戲的資料結構與資料庫 Schema 對應
2. 使用 `Game` 和 `GameProgress` 模型來管理遊戲狀態
3. 整合 NPC 對話系統到 `/api/npc/dialogue` API
4. 整合場景搜尋到 `/api/scene/search` API
5. 整合密碼驗證到 `/api/final/verify` API

### 與 PDF 產生器整合

1. Demo 遊戲的內容可以作為 PDF 產生器的參考
2. 遊戲流程可以轉換為 PDF 中的任務卡
3. 道具內容可以直接用於 PDF 產生

## ⚠️ 注意事項

1. **不要動到其他檔案**：本次實作只新增和修改了上述檔案，不會影響其他功能
2. **圖片大小**：圖片大小可能不一致，已經在 CSS 中調整了顯示方式
3. **動畫製作為主**：如需求中未明確說明的部分，以動畫製作為優先
4. **第一版實作**：這是第一版實作，後續可以根據需要調整細節

## 📞 問題處理

如有任何問題，請檢查：

1. 圖片路徑是否正確（應在 `public/images/` 資料夾）
2. localStorage 是否可用（瀏覽器需支援）
3. Framer Motion 是否正確安裝（`npm install framer-motion`）
4. TypeScript 類型是否正確

## ✅ 檢查清單

合併前請確認：

- [ ] **重要**：所有圖片都已從 `images/` 資料夾移動到 `public/images/` 資料夾（或建立符號連結）
- [ ] `lib/demo-game-storage.ts` 檔案已建立（包含新的道具欄位）
- [ ] `components/demo-game/` 資料夾內的所有元件都已建立
- [ ] `app/demo-game/page.tsx` 已更新
- [ ] `app/globals.css` 已新增場景樣式
- [ ] 測試過開場動畫流程（包裹發光、制服信封顯示、信紙展開）
- [ ] 測試過場景切換
- [ ] 測試過 NPC 對話系統（老師、男同學、女同學）
- [ ] 測試過場景搜尋功能（找到兩個道具）
- [ ] 測試過任務完成和道具收集（題目卡、NaOH、早餐、搜尋道具）
- [ ] 測試過解謎功能（拖放 NaOH 到題目卡）
- [ ] 測試過捷運站多階段場景（station → locker → keypad）
- [ ] 測試過數字鍵盤輸入和錯誤訊息顯示
- [ ] 測試過道具查看器和重置遊戲功能
- [ ] 測試過解謎按鈕顯示條件
- [ ] 測試過結語動畫

## 📦 圖片移動說明

由於 Next.js 的靜態資源需要放在 `public/` 資料夾內，而目前圖片在根目錄的 `images/` 資料夾，需要進行以下操作之一：

### 方法一：移動圖片（推薦）

```bash
# 在專案根目錄執行
mkdir -p public/images
mv images/* public/images/
rmdir images  # 如果 images 資料夾已空
```

### 方法二：建立符號連結（僅適用於 Unix/Linux/Mac）

```bash
# 在專案根目錄執行
mkdir -p public
ln -s ../images public/images
```

### 方法三：複製圖片（保留原始資料夾）

```bash
# 在專案根目錄執行
mkdir -p public/images
cp -r images/* public/images/
```

## 🔄 最新更新（v1.1）

### 主要變更

1. **資料結構擴充**：
   - 新增 `breakfast`、`cistercianCode`、`cistercianSystem` 道具追蹤
   - 新增 `breakfastTaskTriggered` 狀態追蹤早餐任務觸發
   - 新增 `schoolNPCsAppeared` 追蹤 NPC 出場順序

2. **解謎場景改進**：
   - 改為拖放系統，只有 NaOH 可以拖動
   - 移除「使用 NaOH」和「題目顯現」階段
   - 題目卡直接顯示白色方形，覆蓋天主教密碼圖片
   - 錯誤提示「啊，溼掉了……」顯示在「收集的道具：」右側

3. **捷運站場景重構**：
   - 改為多階段場景（station → locker → keypad）
   - 使用數字鍵盤輸入密碼（0-9）
   - 錯誤訊息顯示在按鍵 0 旁邊
   - 點擊區域判斷（置物櫃區域 80-100% 水平、20-60% 垂直；中間提示區域 50-80% 水平、30-65% 垂直）

4. **地圖場景功能**：
   - 新增道具查看器（可查看制服、信紙、已收集道具）
   - 新增重置遊戲進度功能（左上角按鈕）
   - 新增解謎按鈕（當有題目卡和 NaOH 時顯示，位於道具按鈕左側）

5. **學校場景改進**：
   - NPC 隨機出場但持續顯示（老師、男同學、女同學）
   - 場景搜尋可找到兩個道具（天主教密碼圖片、天主教密碼系統圖片）
   - 對話邏輯優化：
     - 老師：正確對話獲得題目卡，之後為簡單寒暄
     - 女同學：觸發買早餐任務，完成後獲得 NaOH，之後為簡單寒暄
     - 男同學：簡單寒暄，不觸發任務
   - 場景搜尋按鈕移至右上角，與返回地圖按鈕等高

6. **開場場景調整**：
   - 包裹發光動畫調整（範圍更大、速度更慢）
   - 發光位置調整至包裹左上角

7. **道具系統**：
   - 題目卡顯示為白色方形（不使用圖片）
   - 信紙角落裝飾（左下角早餐、右下角 NaOH）
   - 道具查看器移除邊框

---

**最後更新**：2024-12-XX
**版本**：v1.1

