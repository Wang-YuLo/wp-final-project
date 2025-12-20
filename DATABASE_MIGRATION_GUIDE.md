# 本地資料庫（localStorage）遷移至線上資料庫指引

## 📋 概述

本文件說明如何將 Demo 遊戲的本地資料儲存（localStorage）遷移至線上資料庫（PostgreSQL），包含資料結構對應、遷移步驟、API 設計和注意事項。

---

## 📊 資料結構對應

### localStorage 資料結構（目前）

```typescript
interface DemoGameProgress {
  // 遊戲階段
  phase: 'opening' | 'map' | 'school' | 'breakfast' | 'mrt' | 'puzzle' | 'ending'
  
  // 任務完成狀態
  tasksCompleted: {
    task1: boolean // 與老師對話
    task2: boolean // 場景搜尋
    task3: boolean // 買早餐給同學
  }
  
  // 道具收集狀態
  collectedItems: {
    item1: boolean // 題目卡
    item2: boolean // 提示卡
    item3: boolean // NaOH 液體
    breakfast: boolean // 早餐（購買後獲得，交給女同學後消失）
    cistercianCode: boolean // 天主教密碼圖片（場景搜尋找到）
    cistercianSystem: boolean // 天主教密碼_system圖片（場景搜尋找到）
  }
  
  // 對話狀態（用於任務一）
  conversationState?: {
    currentStep: number
    path: string[] // 對話路徑
  }
  
  // 早餐店任務是否已觸發（與女同學對話後）
  breakfastTaskTriggered?: boolean
  
  // 學校場景已出場的人物（按出場順序）
  schoolNPCsAppeared?: NPCType[]  // NPCType = 'teacher' | 'male-student' | 'female-student'
  
  // 解謎狀態
  puzzleSolved: boolean
  
  // 最終密碼是否已輸入正確
  finalPasswordEntered: boolean
}
```

### 資料庫結構（Prisma Schema）

```prisma
model GameProgress {
  id                   String       @id @default(uuid())
  gameId               String       // 關聯到 Game
  playerSessionId      String       // 玩家 session 識別碼
  currentTask          Int          @default(1)  // 當前任務編號（1-3）
  collectedItems       Json         @default("[]")  // 已收集道具（JSON 格式）
  conversationState    Json?        // 對話狀態（JSON 格式）
  puzzleSolved         Boolean      @default(false)
  finalPasswordEntered Boolean      @default(false)
  createdAt            DateTime     @default(now())
  updatedAt            DateTime     @updatedAt
  game                 Game         @relation(...)
  submissions          Submission[]
  
  @@unique([gameId, playerSessionId])
  @@index([gameId])
  @@index([playerSessionId])
}
```

---

## 🔄 資料對應關係

### 1. 基本欄位對應

| localStorage 欄位 | 資料庫欄位 | 資料類型 | 說明 |
|-----------------|----------|---------|------|
| `phase` | ❌ 不儲存 | - | 前端狀態，不需要持久化 |
| `tasksCompleted` | `currentTask` | `Int` | 轉換為當前任務編號（1-3） |
| `collectedItems` | `collectedItems` | `Json` | 儲存為 JSON 物件 |
| `conversationState` | `conversationState` | `Json?` | 直接儲存 JSON |
| `puzzleSolved` | `puzzleSolved` | `Boolean` | 直接對應 |
| `finalPasswordEntered` | `finalPasswordEntered` | `Boolean` | 直接對應 |
| `breakfastTaskTriggered` | `conversationState` | `Json?` | 合併到 conversationState 中 |
| `schoolNPCsAppeared` | `conversationState` | `Json?` | 合併到 conversationState 中 |

### 2. 新增欄位

資料庫需要新增以下欄位（目前 Prisma Schema 中缺少）：

| 欄位名稱 | 資料類型 | 說明 | 是否必需 |
|---------|---------|------|---------|
| `gameId` | `String` | 關聯到 Game 模型 | ✅ 必需 |
| `playerSessionId` | `String` | 玩家 session 識別碼 | ✅ 必需 |
| `createdAt` | `DateTime` | 建立時間 | ✅ 自動 |
| `updatedAt` | `DateTime` | 更新時間 | ✅ 自動 |

### 3. JSON 欄位結構設計

#### `collectedItems` JSON 結構

```json
{
  "item1": true,
  "item2": false,
  "item3": true,
  "breakfast": false,
  "cistercianCode": true,
  "cistercianSystem": false
}
```

#### `conversationState` JSON 結構

```json
{
  "currentStep": 2,
  "path": ["start", "correct-1"],
  "breakfastTaskTriggered": true,
  "schoolNPCsAppeared": ["teacher", "female-student"]
}
```

**NPCType 定義**：
- `'teacher'`: 老師
- `'male-student'`: 男同學
- `'female-student'`: 女同學

---

## 📝 需要儲存的資料清單

### 必需儲存的資料

1. **遊戲識別**
   - `gameId`: 遊戲 ID（UUID）
   - `playerSessionId`: 玩家 session ID（可用 cookie 或 localStorage 生成）

2. **任務進度**
   - `currentTask`: 當前任務編號（1-3）
   - `tasksCompleted`: 任務完成狀態（可從 `collectedItems` 推斷，或單獨儲存）

3. **道具收集狀態**
   - `collectedItems`: 所有道具的收集狀態（JSON 物件）
     - `item1`: 題目卡
     - `item2`: 提示卡
     - `item3`: NaOH 液體
     - `breakfast`: 早餐
     - `cistercianCode`: 天主教密碼圖片
     - `cistercianSystem`: 天主教密碼系統圖片

4. **對話狀態**
   - `conversationState`: 對話進度和狀態（JSON 物件）
     - `currentStep`: 當前對話步驟
     - `path`: 對話路徑陣列
     - `breakfastTaskTriggered`: 早餐任務是否已觸發
     - `schoolNPCsAppeared`: 已出場的 NPC 列表

5. **解謎狀態**
   - `puzzleSolved`: 是否已解開謎題
   - `finalPasswordEntered`: 是否已輸入最終密碼

6. **時間戳記**
   - `createdAt`: 建立時間
   - `updatedAt`: 最後更新時間

### 不需要儲存的資料

1. **`phase`**: 前端狀態，每次載入時根據其他資料計算
2. **臨時 UI 狀態**: 如動畫狀態、對話框顯示狀態等

---

## 🔧 Prisma Schema 更新建議

### 方案一：擴充現有 GameProgress 模型（推薦）

```prisma
model GameProgress {
  id                   String       @id @default(uuid())
  gameId               String
  playerSessionId      String
  currentTask          Int          @default(1)
  
  // 擴充 JSON 欄位以支援完整資料結構
  collectedItems       Json         @default("{}")  // 改為物件而非陣列
  conversationState    Json?        // 包含所有對話相關狀態
  tasksCompleted       Json?        // 任務完成狀態（可選，可從其他欄位推斷）
  
  puzzleSolved         Boolean      @default(false)
  finalPasswordEntered Boolean      @default(false)
  
  createdAt            DateTime     @default(now())
  updatedAt            DateTime     @updatedAt
  
  game                 Game         @relation(fields: [gameId], references: [id], onDelete: Cascade)
  submissions          Submission[]

  @@unique([gameId, playerSessionId])
  @@index([gameId])
  @@index([playerSessionId])
}
```

### 方案二：新增獨立欄位（較不推薦，會增加欄位數量）

如果希望更結構化，可以將部分 JSON 資料拆分為獨立欄位：

```prisma
model GameProgress {
  // ... 現有欄位 ...
  
  // 新增獨立欄位
  breakfastTaskTriggered Boolean? @default(false)
  schoolNPCsAppeared     Json?    // 仍使用 JSON，因為是陣列
  
  // ... 其他欄位 ...
}
```

**建議使用方案一**，因為：
- 更靈活，易於擴充
- 減少 schema 變更頻率
- JSON 欄位在 PostgreSQL 中效能良好

---

## 🚀 API 設計建議

### 1. 讀取遊戲進度

```typescript
// GET /api/game-progress?gameId=xxx&playerSessionId=xxx
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const gameId = searchParams.get('gameId')
  const playerSessionId = searchParams.get('playerSessionId')

  if (!gameId || !playerSessionId) {
    return NextResponse.json(
      { error: '缺少必要參數' },
      { status: 400 }
    )
  }

  const progress = await prisma.gameProgress.findUnique({
    where: {
      gameId_playerSessionId: {
        gameId,
        playerSessionId,
      },
    },
  })

  if (!progress) {
    // 如果不存在，建立新的進度記錄
    const newProgress = await prisma.gameProgress.create({
      data: {
        gameId,
        playerSessionId,
        currentTask: 1,
        collectedItems: {},
        puzzleSolved: false,
        finalPasswordEntered: false,
      },
    })
    return NextResponse.json(newProgress)
  }

  return NextResponse.json(progress)
}
```

### 2. 更新遊戲進度

```typescript
// PATCH /api/game-progress/[id]
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()

  // 驗證 Schema
  const updateSchema = z.object({
    currentTask: z.number().int().min(1).max(3).optional(),
    collectedItems: z.record(z.string(), z.boolean()).optional(),
    conversationState: z.record(z.string(), z.unknown()).optional(),
    tasksCompleted: z.record(z.string(), z.boolean()).optional(),
    puzzleSolved: z.boolean().optional(),
    finalPasswordEntered: z.boolean().optional(),
  })

  const validatedData = updateSchema.parse(body)

  // 合併 JSON 欄位（保留現有資料）
  const existing = await prisma.gameProgress.findUnique({
    where: { id },
  })

  if (!existing) {
    return NextResponse.json(
      { error: '遊戲進度不存在' },
      { status: 404 }
    )
  }

  const updated = await prisma.gameProgress.update({
    where: { id },
    data: {
      ...validatedData,
      // 合併 JSON 欄位
      collectedItems: validatedData.collectedItems
        ? { ...(existing.collectedItems as object), ...validatedData.collectedItems }
        : undefined,
      conversationState: validatedData.conversationState
        ? { ...(existing.conversationState as object || {}), ...validatedData.conversationState }
        : undefined,
    },
  })

  return NextResponse.json(updated)
}
```

### 3. 建立遊戲進度

```typescript
// POST /api/game-progress
export async function POST(request: NextRequest) {
  const body = await request.json()
  const { gameId, playerSessionId } = body

  // 檢查是否已存在
  const existing = await prisma.gameProgress.findUnique({
    where: {
      gameId_playerSessionId: {
        gameId,
        playerSessionId,
      },
    },
  })

  if (existing) {
    return NextResponse.json(existing)
  }

  // 建立新記錄
  const progress = await prisma.gameProgress.create({
    data: {
      gameId,
      playerSessionId,
      currentTask: 1,
      collectedItems: {},
      conversationState: {},
      puzzleSolved: false,
      finalPasswordEntered: false,
    },
  })

  return NextResponse.json(progress, { status: 201 })
}
```

---

## ⚠️ 遷移注意事項

### 1. 資料驗證

#### 必需驗證的項目

- **`gameId`**: 必須是有效的 UUID，且對應的 Game 必須存在
- **`playerSessionId`**: 必須是有效的字串（建議使用 UUID 或 session token）
- **`currentTask`**: 必須是 1-3 之間的整數
- **`collectedItems`**: 必須是有效的 JSON 物件，包含所有道具欄位
- **`conversationState`**: 必須是有效的 JSON 物件（可為 null）

#### 資料驗證 Schema（使用 Zod）

```typescript
import { z } from 'zod'

const collectedItemsSchema = z.object({
  item1: z.boolean(),
  item2: z.boolean(),
  item3: z.boolean(),
  breakfast: z.boolean(),
  cistercianCode: z.boolean(),
  cistercianSystem: z.boolean(),
})

const conversationStateSchema = z.object({
  currentStep: z.number().optional(),
  path: z.array(z.string()).optional(),
  breakfastTaskTriggered: z.boolean().optional(),
  schoolNPCsAppeared: z.array(z.string()).optional(),
}).optional()

const gameProgressSchema = z.object({
  gameId: z.string().uuid(),
  playerSessionId: z.string().min(1),
  currentTask: z.number().int().min(1).max(3),
  collectedItems: collectedItemsSchema,
  conversationState: conversationStateSchema,
  puzzleSolved: z.boolean(),
  finalPasswordEntered: z.boolean(),
})
```

### 2. 安全性考量

#### Session 管理

- **`playerSessionId` 生成**：
  - 建議使用 UUID v4 或加密的 session token
  - 可以從 NextAuth session 取得，或使用 cookie 中的 session ID
  - 避免使用可預測的值（如遞增數字）

- **權限控制**：
  - 確保玩家只能存取自己的遊戲進度
  - 驗證 `playerSessionId` 與當前使用者 session 的對應關係
  - 對於 Demo 遊戲，可以允許匿名玩家，但需限制存取範圍

#### 資料保護

- **敏感資料**：不要儲存玩家個人資訊（如真實姓名、Email）在 GameProgress 中
- **IP 記錄**：Submission 模型已包含 IP 欄位，用於記錄答案提交
- **資料加密**：對於敏感資料（如最終密碼），考慮在資料庫層級加密

#### 最終密碼管理

- **儲存位置**：最終密碼儲存在 `Game` 模型的 `finalPassword` 欄位中
- **取得方式**：透過 API 端點 `GET /api/games/[slug]/password` 取得
- **密碼長度限制**：目前前端數字鍵盤限制為 4 位數字，如需更改長度，需同時修改前端驗證邏輯
- **Demo 遊戲 Slug**：預設為 `'demo-game-2024'`，可在 `MRTScene.tsx` 中修改或改為從環境變數讀取
- **向後相容性**：如果 API 載入失敗，前端會自動使用預設值 `'1234'`，確保遊戲仍可運作

**如何更改密碼**：

1. **直接修改資料庫**：
   ```sql
   UPDATE "Game" 
   SET "finalPassword" = '5678' 
   WHERE slug = 'demo-game-2024';
   ```

2. **透過 Prisma Client**：
   ```typescript
   await prisma.game.update({
     where: { slug: 'demo-game-2024' },
     data: { finalPassword: '5678' },
   })
   ```

3. **透過 API**（需實作 PATCH 端點）：
   ```typescript
   await fetch('/api/games/demo-game-2024', {
     method: 'PATCH',
     body: JSON.stringify({ finalPassword: '5678' }),
   })
   ```

### 3. 效能優化

#### 索引設計

```prisma
model GameProgress {
  // ... 欄位 ...
  
  @@unique([gameId, playerSessionId])  // 複合唯一索引
  @@index([gameId])                    // 單一索引
  @@index([playerSessionId])           // 單一索引
  @@index([updatedAt])                 // 建議新增：用於查詢最近更新的進度
}
```

#### 查詢優化

- 使用 `select` 只取得需要的欄位
- 對於 JSON 欄位，使用 PostgreSQL 的 JSON 查詢功能（如 `collectedItems->>'item1'`）
- 考慮快取機制（Redis）來減少資料庫查詢

### 4. 資料遷移步驟

#### 步驟一：更新 Prisma Schema

```bash
# 1. 修改 prisma/schema.prisma
# 2. 建立 migration
npx prisma migrate dev --name update_game_progress_json_structure

# 3. 生成 Prisma Client
npx prisma generate
```

#### 步驟二：更新 API 路由

- 修改 `/api/game-progress` 路由以支援新的資料結構
- 更新驗證 Schema
- 測試 API 端點

#### 步驟三：更新前端程式碼

```typescript
// lib/demo-game-storage.ts
// 將 localStorage 操作改為 API 呼叫

export async function getGameProgress(
  gameId: string,
  playerSessionId: string
): Promise<DemoGameProgress | null> {
  try {
    const response = await fetch(
      `/api/game-progress?gameId=${gameId}&playerSessionId=${playerSessionId}`
    )
    if (!response.ok) return null
    const data = await response.json()
    return transformDatabaseToLocal(data) // 轉換資料格式
  } catch (error) {
    console.error('讀取遊戲進度失敗:', error)
    return null
  }
}

export async function updateGameProgress(
  gameId: string,
  playerSessionId: string,
  updates: Partial<DemoGameProgress>
): Promise<DemoGameProgress | null> {
  try {
    // 先取得現有進度
    const existing = await getGameProgress(gameId, playerSessionId)
    if (!existing) return null

    // 更新資料
    const response = await fetch(`/api/game-progress/${existing.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(transformLocalToDatabase(updates)),
    })
    if (!response.ok) return null
    const data = await response.json()
    return transformDatabaseToLocal(data)
  } catch (error) {
    console.error('更新遊戲進度失敗:', error)
    return null
  }
}
```

#### 步驟四：資料轉換函數

```typescript
// 將資料庫格式轉換為前端格式
function transformDatabaseToLocal(dbData: any): DemoGameProgress {
  const collectedItems = dbData.collectedItems as Record<string, boolean>
  const conversationState = dbData.conversationState as any

  // 計算 phase（根據其他資料推斷）
  const phase = calculatePhase(dbData)

  return {
    phase,
    tasksCompleted: {
      task1: collectedItems.item1 || false,
      task2: collectedItems.cistercianCode || collectedItems.cistercianSystem || false,
      task3: collectedItems.item3 || false,
    },
    collectedItems: {
      item1: collectedItems.item1 || false,
      item2: collectedItems.item2 || false,
      item3: collectedItems.item3 || false,
      breakfast: collectedItems.breakfast || false,
      cistercianCode: collectedItems.cistercianCode || false,
      cistercianSystem: collectedItems.cistercianSystem || false,
    },
    conversationState: conversationState ? {
      currentStep: conversationState.currentStep || 0,
      path: conversationState.path || [],
    } : undefined,
    breakfastTaskTriggered: conversationState?.breakfastTaskTriggered || false,
    schoolNPCsAppeared: conversationState?.schoolNPCsAppeared || [],
    puzzleSolved: dbData.puzzleSolved,
    finalPasswordEntered: dbData.finalPasswordEntered,
  }
}

// 將前端格式轉換為資料庫格式
function transformLocalToDatabase(localData: Partial<DemoGameProgress>): any {
  const updates: any = {}

  if (localData.tasksCompleted) {
    // 可以從 tasksCompleted 推斷 currentTask
    // 或直接更新 collectedItems
  }

  if (localData.collectedItems) {
    updates.collectedItems = localData.collectedItems
  }

  if (localData.conversationState || localData.breakfastTaskTriggered !== undefined || localData.schoolNPCsAppeared) {
    updates.conversationState = {
      ...(localData.conversationState || {}),
      breakfastTaskTriggered: localData.breakfastTaskTriggered,
      schoolNPCsAppeared: localData.schoolNPCsAppeared,
    }
  }

  if (localData.puzzleSolved !== undefined) {
    updates.puzzleSolved = localData.puzzleSolved
  }

  if (localData.finalPasswordEntered !== undefined) {
    updates.finalPasswordEntered = localData.finalPasswordEntered
  }

  return updates
}
```

### 5. 錯誤處理

#### 常見錯誤情況

1. **遊戲不存在**：`gameId` 對應的 Game 不存在
2. **Session 無效**：`playerSessionId` 格式錯誤或不存在
3. **資料格式錯誤**：JSON 欄位格式不符合預期
4. **並發更新**：多個請求同時更新同一筆記錄

#### 錯誤處理策略

```typescript
try {
  const progress = await updateGameProgress(...)
} catch (error) {
  if (error instanceof z.ZodError) {
    // 資料驗證錯誤
    console.error('資料格式錯誤:', error.errors)
  } else if (error.status === 404) {
    // 資源不存在
    console.error('遊戲進度不存在')
  } else if (error.status === 409) {
    // 並發衝突
    console.error('資料衝突，請重新載入')
  } else {
    // 其他錯誤
    console.error('更新失敗:', error)
  }
  
  // 降級處理：使用 localStorage 作為備份
  fallbackToLocalStorage(updates)
}
```

### 6. 向後相容性

#### 過渡期處理

在遷移期間，可以同時支援 localStorage 和資料庫：

```typescript
export async function getGameProgress(
  gameId?: string,
  playerSessionId?: string
): Promise<DemoGameProgress | null> {
  // 優先使用資料庫
  if (gameId && playerSessionId) {
    try {
      const dbProgress = await getGameProgressFromDB(gameId, playerSessionId)
      if (dbProgress) return dbProgress
    } catch (error) {
      console.warn('資料庫讀取失敗，降級到 localStorage:', error)
    }
  }

  // 降級到 localStorage
  return getGameProgressFromLocalStorage()
}
```

---

## 📋 檢查清單

### 遷移前檢查

- [ ] Prisma Schema 已更新，包含所有必要欄位
- [ ] Migration 已建立並執行成功
- [ ] Prisma Client 已重新生成
- [ ] API 路由已實作並測試（包含 `/api/games/[slug]/password`）
- [ ] 資料驗證 Schema 已定義
- [ ] 錯誤處理機制已實作
- [ ] Session 管理機制已實作
- [ ] 最終密碼 API 端點已實作並測試

### 遷移後檢查

- [ ] 前端程式碼已更新為使用 API
- [ ] 資料轉換函數已測試
- [ ] 向後相容性已處理（如有需要）
- [ ] 效能測試已通過
- [ ] 安全性測試已通過
- [ ] 錯誤處理已測試
- [ ] 最終密碼可從資料庫正確讀取
- [ ] 最終密碼更改功能已測試
- [ ] 文件已更新

---

## 🔗 相關文件

- [DEMO_GAME_MERGE_GUIDE.md](./DEMO_GAME_MERGE_GUIDE.md) - Demo 遊戲合併指引
- [專案說明.md](./專案說明.md) - 專案完整規格
- [prisma/schema.prisma](./prisma/schema.prisma) - Prisma Schema 定義

---

## 📝 密碼相關修改檔案清單

### 修改的檔案

1. **`components/demo-game/MRTScene.tsx`**
   - 移除硬編碼的 `CORRECT_PASSWORD = '1234'`
   - 新增 `useEffect` 從 API 載入密碼
   - 新增 `correctPassword` 和 `isLoadingPassword` 狀態
   - 修改 `handlePasswordSubmit` 使用動態載入的密碼
   - 加入錯誤處理和向後相容性（API 失敗時使用預設值）

2. **`app/api/games/[slug]/password/route.ts`**（新增檔案）
   - 建立新的 API 端點 `GET /api/games/[slug]/password`
   - 根據遊戲 slug 查詢並回傳 `finalPassword`
   - 不需要認證（玩家遊玩時使用）

3. **`prisma/seed.ts`**
   - 更新 Demo 遊戲的 `finalPassword` 從 `'MEMORY2024'` 改為 `'1234'`
   - 加入註解說明密碼可從資料庫更改

### 相關檔案（未修改但相關）

- **`prisma/schema.prisma`**：`Game` 模型已包含 `finalPassword` 欄位
- **`app/api/games/route.ts`**：建立遊戲時已包含 `finalPassword` 欄位

### 注意事項

- **密碼長度限制**：目前前端數字鍵盤限制為 4 位數字，如需更改長度，需同時修改：
  - `MRTScene.tsx` 中的 `password.length !== 4` 檢查
  - 數字鍵盤的顯示邏輯（`Array.from({ length: 4 })`）
- **Demo 遊戲 Slug**：目前使用 `'demo-game-2024'`，可在 `MRTScene.tsx` 第 17 行修改，或改為從環境變數讀取
- **向後相容性**：如果 API 載入失敗，會自動使用預設值 `'1234'`，確保遊戲仍可運作

---

**最後更新**：2024-12-XX  
**版本**：v1.1（新增密碼管理相關內容）

