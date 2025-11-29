import { PrismaClient } from '@prisma/client'

// 定義全域變數類型（用於 TypeScript）
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// 建立 PrismaClient 單例
// 在開發環境中，使用全域變數來避免 hot reload 時建立多個連線
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? ['query', 'error', 'warn']
        : ['error'],
  })

// 在開發環境中，將 prisma 實例儲存到全域變數
// 這樣在 hot reload 時可以重用同一個實例
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

// 匯出 PrismaClient 類型（方便在其他地方使用）
export type { PrismaClient } from '@prisma/client'

