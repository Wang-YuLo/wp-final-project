/**
 * 遊戲相關工具函數
 */

/**
 * 密碼正規化（lowercase + trim）
 */
export function normalizePassword(password: string): string {
  return password.toLowerCase().trim()
}

/**
 * 判斷座標是否在指定區域內
 * @param x 點擊的 x 座標
 * @param y 點擊的 y 座標
 * @param area 區域範圍 { x, y, width, height }
 * @returns 是否在區域內
 */
export function isCoordinateInArea(
  x: number,
  y: number,
  area: { x: number; y: number; width: number; height: number }
): boolean {
  return (
    x >= area.x &&
    x <= area.x + area.width &&
    y >= area.y &&
    y <= area.y + area.height
  )
}

/**
 * 驗證對話路徑是否匹配正確路徑
 * @param path 當前對話路徑（節點 ID 陣列）
 * @param correctPath 正確的對話路徑
 * @returns 是否匹配
 */
export function validateDialoguePath(
  path: string[],
  correctPath: string[]
): boolean {
  // 檢查路徑長度
  if (path.length !== correctPath.length) {
    return false
  }

  // 檢查每個節點是否匹配
  for (let i = 0; i < path.length; i++) {
    if (path[i] !== correctPath[i]) {
      return false
    }
  }

  return true
}

/**
 * 取得下一個對話節點
 * @param dialogueTree 對話樹結構
 * @param currentNode 當前節點 ID
 * @param selectedOption 選擇的選項（next 值）
 * @returns 下一個對話節點，如果不存在則回傳 null
 */
export function getNextDialogueNode(
  dialogueTree: any,
  currentNode: string,
  selectedOption: string
): any | null {
  // 取得當前節點
  const current = dialogueTree[currentNode]
  if (!current) {
    return null
  }

  // 檢查選項是否存在
  if (!current.options) {
    return null
  }

  // 尋找匹配的選項
  const selected = current.options.find(
    (opt: any) => opt.next === selectedOption
  )

  if (!selected) {
    return null
  }

  // 取得下一個節點
  const nextNode = dialogueTree[selectedOption]
  return nextNode || null
}

/**
 * 取得對話路徑（從 conversationState 中提取）
 * @param conversationState 對話狀態
 * @returns 對話路徑陣列
 */
export function getDialoguePath(conversationState: any): string[] {
  if (!conversationState || !conversationState.path) {
    return []
  }
  return Array.isArray(conversationState.path) ? conversationState.path : []
}

