import { auth } from '@/app/api/auth/[...nextauth]/route'
import { NextResponse } from 'next/server'

/**
 * 取得當前使用者的 session
 * 用於 Server Components 和 API Routes
 * 
 * @returns Session 物件，如果未登入則回傳 null
 */
export async function getServerSession() {
  return await auth()
}

/**
 * 要求使用者必須登入
 * 如果未登入，回傳 401 錯誤的 NextResponse
 * 用於 API Routes
 * 
 * @returns 如果已登入，回傳 session；如果未登入，回傳 401 錯誤的 NextResponse
 * 
 * @example
 * ```typescript
 * export async function GET() {
 *   const authResult = await requireAuth()
 *   if (authResult instanceof NextResponse) {
 *     return authResult // 未登入，回傳 401 錯誤
 *   }
 *   const session = authResult // 已登入，取得 session
 *   // 繼續處理...
 * }
 * ```
 */
export async function requireAuth() {
  const session = await getServerSession()

  if (!session?.user) {
    return NextResponse.json(
      { error: '未授權，請先登入' },
      { status: 401 }
    )
  }

  return session
}

/**
 * 取得當前使用者 ID
 * 如果未登入，回傳 null
 * 
 * @returns 使用者 ID 或 null
 */
export async function getCurrentUserId(): Promise<string | null> {
  const session = await getServerSession()
  return session?.user?.id || null
}

