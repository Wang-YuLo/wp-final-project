import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import Google from 'next-auth/providers/google'
import { prisma } from '@/lib/prisma'
import * as bcrypt from 'bcryptjs'

const authConfig = {
  providers: [
    Credentials({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const email = credentials.email as string
        const password = credentials.password as string

        // 查詢使用者
        const user = await prisma.user.findUnique({
          where: { email },
        })

        if (!user) {
          return null
        }

        // 驗證密碼（如果使用者有設定密碼）
        if (!user.password) {
          return null // 使用 Google 登入的使用者沒有密碼
        }

        const isPasswordValid = await bcrypt.compare(password, user.password)

        if (!isPasswordValid) {
          return null
        }

        // 回傳使用者資訊（會儲存在 session 中）
        return {
          id: user.id,
          email: user.email,
          name: user.name,
        }
      },
    }),
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  session: {
    strategy: 'jwt' as const,
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  callbacks: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async signIn({ user, account }: { user: any; account?: any }) {
      // 如果是 Google OAuth 登入
      if (account?.provider === 'google') {
        try {
          // 檢查使用者是否已存在
          const existingUser = await prisma.user.findUnique({
            where: { email: user.email! },
          })

          // 如果使用者不存在，建立新使用者
          if (!existingUser) {
            await prisma.user.create({
              data: {
                email: user.email!,
                name: user.name || null,
                password: '', // Google 登入不需要密碼，暫時使用空字串
              },
            })
          }
        } catch (error) {
          console.error('Google 登入錯誤:', error)
          return false
        }
      }
      return true
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async jwt({ token, user, account }: { token: any; user?: any; account?: any }) {
      // 第一次登入時，將使用者資訊加入 token
      if (user) {
        // 如果是 OAuth 登入，需要從資料庫取得使用者 ID
        if (account?.provider === 'google') {
          const dbUser = await prisma.user.findUnique({
            where: { email: user.email! },
          })
          if (dbUser) {
            token.id = dbUser.id
            token.email = dbUser.email
            token.name = dbUser.name
          }
        } else {
          // Credentials 登入
          token.id = user.id
          token.email = user.email
          token.name = user.name
        }
      }
      return token
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async session({ session, token }: { session: any; token: any }) {
      // 將 token 中的資訊加入 session
      if (session.user) {
        session.user.id = token.id as string
        session.user.email = token.email as string
        session.user.name = token.name as string | null
      }
      return session
    },
  },
}

export const { handlers, signIn, signOut, auth } = NextAuth(authConfig)

// 匯出 GET 和 POST handlers
export const { GET, POST } = handlers

