import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

/**
 * GET /api/admin/users
 * 取得所有用戶列表及其遊戲統計
 * 
 * 回傳格式：
 * {
 *   users: [
 *     {
 *       id: string,
 *       email: string,
 *       name: string | null,
 *       image: string | null,
 *       createdAt: string,
 *       hasPassword: boolean, // 是否有密碼（Credentials 登入）
 *       isOAuth: boolean,    // 是否為 OAuth 登入
 *       gameCount: number    // 創建的遊戲數量
 *     }
 *   ],
 *   totalUsers: number,
 *   totalGames: number
 * }
 */
export async function GET(request: NextRequest) {
  try {
    // 檢查是否已登入
    const authResult = await requireAuth()
    if (authResult instanceof NextResponse) {
      return authResult // 未登入，回傳 401 錯誤
    }

    // 簡單的管理員檢查：可以透過環境變數設定管理員 email
    // 或者可以檢查特定 email 是否為管理員
    const adminEmails = process.env.ADMIN_EMAILS?.split(',') || []
    const currentUserEmail = authResult.user.email

    if (!adminEmails.includes(currentUserEmail || '')) {
      return NextResponse.json(
        { error: '權限不足，僅管理員可訪問此頁面' },
        { status: 403 }
      )
    }

    // 取得所有用戶及其遊戲數量
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        image: true,
        createdAt: true,
        password: true, // 用來判斷是否為 OAuth 用戶
        _count: {
          select: {
            games: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    // 計算總遊戲數
    const totalGames = await prisma.game.count()

    // 格式化用戶資料
    const formattedUsers = users.map((user) => ({
      id: user.id,
      email: user.email,
      name: user.name,
      image: user.image,
      createdAt: user.createdAt.toISOString(),
      hasPassword: !!user.password,
      isOAuth: !user.password,
      gameCount: user._count.games,
    }))

    return NextResponse.json({
      users: formattedUsers,
      totalUsers: users.length,
      totalGames,
    })
  } catch (error) {
    console.error('取得用戶列表錯誤:', error)
    return NextResponse.json(
      { error: '取得用戶列表失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

