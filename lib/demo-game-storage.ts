/**
 * Demo 遊戲進度管理工具
 * 目前使用 localStorage，之後可改為後端 API
 */

export type NPCType = 'teacher' | 'male-student' | 'female-student'

export interface DemoGameProgress {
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
  schoolNPCsAppeared?: NPCType[]
  
  // 解謎狀態
  puzzleSolved: boolean
  
  // 最終密碼是否已輸入正確
  finalPasswordEntered: boolean
  
  // 最終密碼（儲存在本地端，之後可改為從資料庫讀取）
  finalPassword?: string
}

const STORAGE_KEY = 'demo_game_progress'

/**
 * 取得遊戲進度
 */
export function getGameProgress(): DemoGameProgress | null {
  if (typeof window === 'undefined') return null
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return null
    return JSON.parse(stored) as DemoGameProgress
  } catch (error) {
    console.error('讀取遊戲進度失敗:', error)
    return null
  }
}

/**
 * 儲存遊戲進度
 */
export function saveGameProgress(progress: DemoGameProgress): void {
  if (typeof window === 'undefined') return
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch (error) {
    console.error('儲存遊戲進度失敗:', error)
  }
}

/**
 * 初始化遊戲進度
 */
export function initGameProgress(): DemoGameProgress {
  return {
    phase: 'opening',
    tasksCompleted: {
      task1: false,
      task2: false,
      task3: false,
    },
    collectedItems: {
      item1: false,
      item2: false,
      item3: false,
      breakfast: false,
      cistercianCode: false,
      cistercianSystem: false,
    },
    puzzleSolved: false,
    finalPasswordEntered: false,
    finalPassword: '1234', // 預設密碼（之後可改為從資料庫讀取）
  }
}

/**
 * 取得或初始化遊戲進度
 */
export function getOrInitGameProgress(): DemoGameProgress {
  const existing = getGameProgress()
  if (existing) {
    return existing
  }
  const newProgress = initGameProgress()
  saveGameProgress(newProgress)
  return newProgress
}

/**
 * 更新遊戲進度
 */
export function updateGameProgress(
  updates: Partial<DemoGameProgress>
): DemoGameProgress {
  const current = getOrInitGameProgress()
  const updated = { ...current, ...updates }
  saveGameProgress(updated)
  return updated
}

/**
 * 重置遊戲進度
 */
export function resetGameProgress(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(STORAGE_KEY)
}

/**
 * 檢查是否可進入解謎階段（需有題目卡和NaOH）
 */
export function canEnterPuzzlePhase(): boolean {
  const progress = getGameProgress()
  if (!progress) return false
  return (
    progress.collectedItems.item1 && // 題目卡
    progress.collectedItems.item3    // NaOH 液體
  )
}

/**
 * 檢查是否可進入最終階段（需解開謎題）
 */
export function canEnterFinalPhase(): boolean {
  const progress = getGameProgress()
  if (!progress) return false
  return progress.puzzleSolved
}

/**
 * 檢查是否所有任務都已完成
 */
export function areAllTasksCompleted(): boolean {
  const progress = getGameProgress()
  if (!progress) return false
  return (
    progress.tasksCompleted.task1 &&
    progress.tasksCompleted.task2 &&
    progress.tasksCompleted.task3
  )
}

