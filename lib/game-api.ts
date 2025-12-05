/**
 * 遊戲相關 API 呼叫封裝
 */

const DEMO_GAME_SLUG = 'demo-game-2024'

export interface GameInfo {
  id: string
  slug: string
  recipientName: string
  openingStory: string | null
  endingMessage: string
  sceneImageUrl: string | null
  locations: string[]
  tasks: Array<{
    taskNumber: number
    taskName: string
    location: string
    taskType: string
    npcId: string | null
    npcName: string | null
  }>
}

export interface GameProgress {
  id: string
  gameId: string
  playerSessionId: string
  currentTask: number
  collectedItems: string[]
  conversationState: any
  puzzleSolved: boolean
  finalPasswordEntered: boolean
}

export interface Item {
  id: string
  itemName: string
  itemType: string
  content: string | null
  usage: string | null
  itemNumber: number
}

/**
 * 取得遊戲資訊
 */
export async function getGameInfo(slug: string): Promise<GameInfo> {
  const response = await fetch(`/api/games/${slug}`)
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || '取得遊戲資訊失敗')
  }
  return response.json()
}

/**
 * 初始化遊戲進度
 */
export async function initGameProgress(
  gameId: string,
  playerSessionId: string
): Promise<GameProgress> {
  const response = await fetch('/api/game-progress', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ gameId, playerSessionId }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || '初始化遊戲進度失敗')
  }

  return response.json()
}

/**
 * 取得遊戲進度
 */
export async function getGameProgress(
  gameId: string,
  sessionId: string
): Promise<GameProgress | null> {
  const response = await fetch(
    `/api/game-progress?gameId=${gameId}&sessionId=${sessionId}`
  )

  if (!response.ok) {
    if (response.status === 404) {
      return null
    }
    const error = await response.json()
    throw new Error(error.error || '取得遊戲進度失敗')
  }

  return response.json()
}

/**
 * 取得已收集的道具列表
 */
export async function getCollectedItems(
  gameProgressId: string
): Promise<Item[]> {
  const response = await fetch(
    `/api/items?gameProgressId=${gameProgressId}`
  )

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || '取得道具列表失敗')
  }

  return response.json()
}

/**
 * 產生玩家 Session ID
 */
export function generatePlayerSessionId(): string {
  return `player_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
}

/**
 * NPC 對話 API
 */
export interface DialogueResponse {
  nextDialogue: {
    text: string
    options?: Array<{ text: string; next: string }>
  }
  dialogueOptions: Array<{ text: string; next: string }>
  taskCompleted?: boolean
  itemUnlocked?: {
    id: string
    itemName: string
    itemNumber: number
  }
}

export async function sendDialogue(
  gameProgressId: string,
  npcId: string,
  selectedOption: string
): Promise<DialogueResponse> {
  const response = await fetch('/api/npc/dialogue', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ gameProgressId, npcId, selectedOption }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'NPC 對話處理失敗')
  }

  return response.json()
}

/**
 * 場景搜尋 API
 */
export interface SceneSearchResponse {
  success: boolean
  message: string
  itemUnlocked?: {
    id: string
    itemName: string
    itemNumber: number
  }
  hint?: string
}

export async function searchScene(
  gameProgressId: string,
  location: string,
  searchArea: { x: number; y: number }
): Promise<SceneSearchResponse> {
  const response = await fetch('/api/scene/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ gameProgressId, location, searchArea }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || '場景搜尋失敗')
  }

  return response.json()
}

/**
 * 道具收集 API
 */
export interface CollectItemResponse {
  success: boolean
  collectedItems: Array<{
    id: string
    itemName: string
    itemNumber: number
  }>
}

export async function collectItem(
  gameProgressId: string,
  itemId: string
): Promise<CollectItemResponse> {
  const response = await fetch('/api/items/collect', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ gameProgressId, itemId }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || '道具收集失敗')
  }

  return response.json()
}

/**
 * 解謎 API
 */
export interface PuzzleSolveResponse {
  success: boolean
  puzzleSolved: boolean
  revealedQuestion?: string
  error?: string
}

export async function solvePuzzle(
  gameProgressId: string,
  item1Id: string,
  item2Id: string,
  item3Id: string
): Promise<PuzzleSolveResponse> {
  const response = await fetch('/api/puzzle/solve', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ gameProgressId, item1Id, item2Id, item3Id }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || '解謎驗證失敗')
  }

  return response.json()
}

/**
 * 最終密碼驗證 API
 */
export interface FinalVerifyResponse {
  success: boolean
  correct: boolean
  endingMessage?: string
  error?: string
}

export async function verifyFinalPassword(
  gameProgressId: string,
  password: string
): Promise<FinalVerifyResponse> {
  const response = await fetch('/api/final/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ gameProgressId, password }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || '最終密碼驗證失敗')
  }

  return response.json()
}

