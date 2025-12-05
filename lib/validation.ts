import { z } from 'zod'

/**
 * 共用驗證 Schema
 */

// Email 驗證
export const emailSchema = z.string().email('請輸入有效的 Email')

// 密碼驗證（至少 6 字元，包含英文字母和數字）
export const passwordSchema = z
  .string()
  .min(6, '密碼至少需要 6 個字元')
  .regex(/[a-zA-Z]/, '密碼必須包含英文字母')
  .regex(/[0-9]/, '密碼必須包含數字')

// UUID 驗證
export const uuidSchema = z.string().uuid('UUID 格式不正確')

// Slug 驗證（字母、數字、連字號、底線）
export const slugSchema = z
  .string()
  .min(1, 'Slug 不能為空')
  .regex(/^[a-zA-Z0-9_-]+$/, 'Slug 只能包含字母、數字、連字號和底線')

// 使用者註冊 Schema
export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  name: z.string().optional(),
})

// 使用者登入 Schema
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, '請輸入密碼'),
})

// 建立遊戲 Schema
export const createGameSchema = z.object({
  recipientName: z.string().min(1, '受贈者名字為必填'),
  openingStory: z.string().optional(),
  endingMessage: z.string().min(1, '結語訊息為必填'),
  finalPassword: z.string().min(4, '最終密碼至少需要 4 個字元'),
  sceneImageUrl: z
    .string()
    .url('場景圖片 URL 格式不正確')
    .optional()
    .or(z.literal('')),
})

// 建立遊戲進度 Schema
export const createGameProgressSchema = z.object({
  gameId: uuidSchema,
  playerSessionId: z.string().min(1, 'playerSessionId 為必填'),
})

// 更新遊戲進度 Schema
export const updateGameProgressSchema = z.object({
  currentTask: z.number().int().min(1).max(4).optional(), // 任務三完成後為 4
  collectedItems: z.array(z.string()).optional(),
  conversationState: z.record(z.string(), z.unknown()).optional(),
  puzzleSolved: z.boolean().optional(),
  finalPasswordEntered: z.boolean().optional(),
})

// 任務驗證 Schema
export const taskSchema = z.object({
  taskNumber: z.number().int().min(1).max(3),
  taskName: z.string().min(1, '任務名稱為必填'),
  location: z.string().min(1, '地點為必填'),
  description: z.string().min(1, '任務描述為必填'),
  hints: z
    .object({
      easy: z.string().optional(),
      medium: z.string().optional(),
      hard: z.string().optional(),
    })
    .optional(),
  answer: z.string().min(1, '任務答案為必填'),
  taskType: z.enum(['dialogue', 'search', 'item']),
})

// 道具驗證 Schema
export const itemSchema = z.object({
  itemNumber: z.number().int().min(1).max(3),
  itemName: z.string().min(1, '道具名稱為必填'),
  itemType: z.enum(['questionCard', 'hintCard', 'specialItem']),
  content: z.string().optional(),
  usage: z.string().optional(),
})

// NPC 驗證 Schema
export const npcSchema = z.object({
  npcName: z.string().min(1, 'NPC 名稱為必填'),
  dialogueTree: z.record(z.string(), z.unknown()),
  correctPath: z.array(z.unknown()),
})

