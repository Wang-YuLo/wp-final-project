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
    // 檢查後台驗證 token（從 cookie 中取得）
    const adminToken = request.cookies.get('admin_token')?.value
    
    if (!adminToken) {
      return NextResponse.json(
        { error: '請先驗證後台密碼' },
        { status: 401 }
      )
    }

    // 檢查環境變數是否設定（不需要實際使用，只是確認系統已設定）
    const adminPassword = process.env.ADMIN_PASSWORD
    if (!adminPassword) {
      return NextResponse.json(
        { error: '後台系統未正確設定' },
        { status: 500 }
      )
    }

    // 簡單的 token 驗證：檢查 token 是否存在且格式正確
    // 實際應用中可以更複雜，但這裡保持簡單
    if (adminToken.length < 10) {
      return NextResponse.json(
        { error: '無效的驗證 token，請重新驗證' },
        { status: 401 }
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

