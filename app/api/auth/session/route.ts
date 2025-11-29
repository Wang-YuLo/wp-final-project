import { NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'

/**
 * GET /api/auth/session
 * 取得當前使用者的 session
 */
export async function GET() {
  try {
    const session = await getServerSession()

    if (!session?.user) {
      return NextResponse.json(
        { user: null },
        { status: 200 }
      )
    }

    return NextResponse.json({
      user: {
        id: session.user.id,
        email: session.user.email,
        name: session.user.name,
      },
    })
  } catch (error) {
    console.error('取得 session 錯誤:', error)
    return NextResponse.json(
      { error: '取得 session 失敗' },
      { status: 500 }
    )
  }
}

