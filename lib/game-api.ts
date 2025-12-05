/**
 * 遊戲相關 API 整合函數庫
 * 封裝所有遊戲相關的 API 呼叫
 */

export interface GameInfo {
  id: string
  slug: string
  recipientName: string
  openingStory: string
  endingMessage: string
  sceneImageUrl: string
  locations: string[]
  tasks: Array<{
    taskNumber: number
    taskName: string
    location: string
    taskType: string
    npcId?: string | null
    npcName?: string | null
    hints?: any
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
  createdAt: string
  updatedAt: string
}

export interface Item {
  id: string
  itemName: string
  itemType: string
  content: string
  usage: string
  itemNumber: number
}

export interface ItemUnlocked {
  id: string
  itemName: string
  itemNumber: number
}

export interface DialogueResponse {
  nextDialogue: {
    text: string
    options?: Array<{ text: string; next: string }>
  }
  dialogueOptions: Array<{ text: string; next: string }>
  taskCompleted?: boolean
  itemUnlocked?: ItemUnlocked
  dialogueEnded?: boolean
}

export interface SceneSearchResponse {
  success: boolean
  message: string
  itemUnlocked?: ItemUnlocked
  hint?: string
}

export interface PuzzleSolveResponse {
  success: boolean
  puzzleSolved: boolean
  revealedQuestion?: string
  error?: string
}

export interface FinalVerifyResponse {
  success: boolean
  correct: boolean
  endingMessage?: string
  error?: string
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
 * 取得或建立遊戲進度
 */
export async function getOrCreateGameProgress(
  gameId: string,
  playerSessionId: string
): Promise<GameProgress> {
  // 先嘗試取得現有進度
  const getResponse = await fetch(
    `/api/game-progress?gameId=${gameId}&sessionId=${playerSessionId}`
  )

  if (getResponse.ok) {
    return getResponse.json()
  }

  // 如果不存在，建立新的進度
  const postResponse = await fetch('/api/game-progress', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      gameId,
      playerSessionId,
    }),
  })

  if (!postResponse.ok) {
    const error = await postResponse.json()
    throw new Error(error.error || '建立遊戲進度失敗')
  }

  return postResponse.json()
}

/**
 * 取得 NPC 初始對話
 */
export async function getNPCInitialDialogue(
  npcId: string,
  gameProgressId: string
): Promise<{ dialogue: { text: string; options?: Array<{ text: string; next: string }> } }> {
  const response = await fetch('/api/npc/initial', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      npcId,
      gameProgressId,
    }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || '取得 NPC 初始對話失敗')
  }

  return response.json()
}

/**
 * 發送對話選項
 */
export async function sendDialogueOption(
  gameProgressId: string,
  npcId: string,
  selectedOption: string
): Promise<DialogueResponse> {
  const response = await fetch('/api/npc/dialogue', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      gameProgressId,
      npcId,
      selectedOption,
    }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || '處理對話選項失敗')
  }

  return response.json()
}

/**
 * 場景搜尋
 */
export async function searchScene(
  gameProgressId: string,
  location: string,
  x: number,
  y: number
): Promise<SceneSearchResponse> {
  const response = await fetch('/api/scene/search', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      gameProgressId,
      location,
      searchArea: { x, y },
    }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || '場景搜尋失敗')
  }

  return response.json()
}

/**
 * 收集道具
 */
export async function collectItem(
  gameProgressId: string,
  itemId: string
): Promise<{ success: boolean; collectedItems: Array<{ id: string; itemName: string; itemNumber: number }> }> {
  const response = await fetch('/api/items/collect', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      gameProgressId,
      itemId,
    }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || '收集道具失敗')
  }

  return response.json()
}

/**
 * 取得已收集道具列表
 */
export async function getCollectedItems(gameProgressId: string): Promise<Item[]> {
  const response = await fetch(`/api/items?gameProgressId=${gameProgressId}`)
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || '取得道具列表失敗')
  }
  return response.json()
}

/**
 * 解謎
 */
export async function solvePuzzle(
  gameProgressId: string,
  item1Id: string,
  item2Id: string,
  item3Id: string
): Promise<PuzzleSolveResponse> {
  const response = await fetch('/api/puzzle/solve', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      gameProgressId,
      item1Id,
      item2Id,
      item3Id,
    }),
  })

  if (!response.ok) {
    const error = await response.json()
    return {
      success: false,
      puzzleSolved: false,
      error: error.error || '解謎失敗',
    }
  }

  return response.json()
}

/**
 * 驗證最終密碼
 */
export async function verifyFinalPassword(
  gameProgressId: string,
  password: string
): Promise<FinalVerifyResponse> {
  const response = await fetch('/api/final/verify', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      gameProgressId,
      password,
    }),
  })

  if (!response.ok) {
    const error = await response.json()
    return {
      success: false,
      correct: false,
      error: error.error || '驗證密碼失敗',
    }
  }

  return response.json()
}

