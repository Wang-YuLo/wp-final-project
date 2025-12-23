import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import Google from 'next-auth/providers/google'
import GitHub from 'next-auth/providers/github'
import { prisma } from '@/lib/prisma'
import * as bcrypt from 'bcryptjs'

// 檢查環境變數是否設定
const googleClientId = process.env.GOOGLE_CLIENT_ID
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET
const githubClientId = process.env.GITHUB_CLIENT_ID
const githubClientSecret = process.env.GITHUB_CLIENT_SECRET

if (!googleClientId || !googleClientSecret) {
  console.warn('⚠️ Google OAuth 環境變數未設定：')
  console.warn('  GOOGLE_CLIENT_ID:', googleClientId ? '已設定' : '❌ 未設定')
  console.warn('  GOOGLE_CLIENT_SECRET:', googleClientSecret ? '已設定' : '❌ 未設定')
}

if (!githubClientId || !githubClientSecret) {
  console.warn('⚠️ GitHub OAuth 環境變數未設定：')
  console.warn('  GITHUB_CLIENT_ID:', githubClientId ? '已設定' : '❌ 未設定')
  console.warn('  GITHUB_CLIENT_SECRET:', githubClientSecret ? '已設定' : '❌ 未設定')
}

const authConfig = {
  trustHost: true, // 信任主機（生產環境需要）
  providers: [
    Google({
      clientId: googleClientId || '',
      clientSecret: googleClientSecret || '',
    }),
    GitHub({
      clientId: githubClientId || '',
      clientSecret: githubClientSecret || '',
    }),
    Credentials({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        // #region agent log
        if (process.env.NODE_ENV === 'development') {
          fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'nextauth/route.ts:14',message:'Authorize function called',data:{hasEmail:!!credentials?.email,hasPassword:!!credentials?.password},timestamp:Date.now(),sessionId:'debug-session',runId:'login-test',hypothesisId:'B'})}).catch(()=>{});
        }
        // #endregion
        if (!credentials?.email || !credentials?.password) {
          // #region agent log
          if (process.env.NODE_ENV === 'development') {
            fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'nextauth/route.ts:16',message:'Missing credentials',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'login-test',hypothesisId:'B'})}).catch(()=>{});
          }
          // #endregion
          return null
        }

        const email = credentials.email as string
        const password = credentials.password as string
        // #region agent log
        if (process.env.NODE_ENV === 'development') {
          fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'nextauth/route.ts:21',message:'Credentials extracted',data:{email,passwordLength:password.length},timestamp:Date.now(),sessionId:'debug-session',runId:'login-test',hypothesisId:'B'})}).catch(()=>{});
        }
        // #endregion

        // 查詢使用者
        const user = await prisma.user.findUnique({
          where: { email },
        })
        // #region agent log
        if (process.env.NODE_ENV === 'development') {
          fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'nextauth/route.ts:25',message:'User query result',data:{email,userFound:!!user,userId:user?.id},timestamp:Date.now(),sessionId:'debug-session',runId:'login-test',hypothesisId:'B'})}).catch(()=>{});
        }
        // #endregion

        if (!user) {
          // #region agent log
          if (process.env.NODE_ENV === 'development') {
            fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'nextauth/route.ts:29',message:'User not found',data:{email},timestamp:Date.now(),sessionId:'debug-session',runId:'login-test',hypothesisId:'B'})}).catch(()=>{});
          }
          // #endregion
          return null
        }

        // 檢查使用者是否有密碼（OAuth 使用者沒有密碼）
        if (!user.password) {
          // #region agent log
          if (process.env.NODE_ENV === 'development') {
            fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'nextauth/route.ts:33',message:'User has no password (OAuth user)',data:{userId:user.id},timestamp:Date.now(),sessionId:'debug-session',runId:'login-test',hypothesisId:'B'})}).catch(()=>{});
          }
          // #endregion
          return null
        }

        // 驗證密碼
        const isPasswordValid = await bcrypt.compare(password, user.password)
        // #region agent log
        if (process.env.NODE_ENV === 'development') {
          fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'nextauth/route.ts:36',message:'Password validation result',data:{isPasswordValid,userId:user.id},timestamp:Date.now(),sessionId:'debug-session',runId:'login-test',hypothesisId:'B'})}).catch(()=>{});
        }
        // #endregion

        if (!isPasswordValid) {
          // #region agent log
          if (process.env.NODE_ENV === 'development') {
            fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'nextauth/route.ts:40',message:'Password invalid',data:{userId:user.id},timestamp:Date.now(),sessionId:'debug-session',runId:'login-test',hypothesisId:'B'})}).catch(()=>{});
          }
          // #endregion
          return null
        }

        // 回傳使用者資訊（會儲存在 session 中）
        const userInfo = {
          id: user.id,
          email: user.email,
          name: user.name,
        }
        // #region agent log
        if (process.env.NODE_ENV === 'development') {
          fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'nextauth/route.ts:44',message:'Authorization successful',data:userInfo,timestamp:Date.now(),sessionId:'debug-session',runId:'login-test',hypothesisId:'B'})}).catch(()=>{});
        }
        // #endregion
        return userInfo
      },
    }),
  ],
  session: {
    strategy: 'jwt' as const,
    maxAge: 30 * 24 * 60 * 60, // 30 天
  },
  pages: {
    signIn: '/login',
    error: '/login?error=OAuthSignIn',
  },
  debug: process.env.NODE_ENV === 'development', // 開發環境啟用除錯模式
  // 確保在生產環境中正確處理 session
  useSecureCookies: process.env.NODE_ENV === 'production',
  callbacks: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async signIn({ user, account, profile }: { user: any; account?: any; profile?: any }) {
      // #region agent log
      if (process.env.NODE_ENV === 'development') {
        fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'nextauth/route.ts:94',message:'SignIn callback called',data:{provider:account?.provider,hasUser:!!user,hasEmail:!!user?.email},timestamp:Date.now(),sessionId:'debug-session',runId:'google-oauth-test',hypothesisId:'A'})}).catch(()=>{});
      }
      // #endregion
      // 如果是 OAuth 登入（Google 或 GitHub），檢查或建立使用者
      if (account?.provider === 'google' || account?.provider === 'github') {
        try {
          // #region agent log
          if (process.env.NODE_ENV === 'development') {
            fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'nextauth/route.ts:99',message:'OAuth signIn started',data:{provider:account.provider,email:user.email,name:user.name},timestamp:Date.now(),sessionId:'debug-session',runId:'oauth-test',hypothesisId:'A'})}).catch(()=>{});
          }
          // #endregion
          // 檢查使用者是否已存在
          let dbUser = await prisma.user.findUnique({
            where: { email: user.email! },
          })
          // #region agent log
          if (process.env.NODE_ENV === 'development') {
            fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'nextauth/route.ts:104',message:'User lookup result',data:{email:user.email,userExists:!!dbUser,userId:dbUser?.id},timestamp:Date.now(),sessionId:'debug-session',runId:'google-oauth-test',hypothesisId:'A'})}).catch(()=>{});
          }
          // #endregion

          // 如果使用者不存在，建立新使用者
          if (!dbUser) {
            dbUser = await prisma.user.create({
              data: {
                email: user.email!,
                name: user.name || profile?.name || null,
                image: user.image || profile?.picture || null,
                // OAuth 使用者沒有密碼，不設定 password 欄位（使用 undefined）
              },
            })
          } else {
            // 如果使用者已存在，更新名稱和頭像（如果有的話）
            // 只更新有變更的欄位
            const updateData: {
              name?: string | null
              image?: string | null
            } = {}
            
            if (user.name || profile?.name) {
              updateData.name = user.name || profile?.name || dbUser.name
            }
            
            if (user.image || profile?.picture) {
              updateData.image = user.image || profile?.picture || dbUser.image || null
            }
            
            // 只有在有資料需要更新時才執行更新
            if (Object.keys(updateData).length > 0) {
              try {
                dbUser = await prisma.user.update({
                  where: { id: dbUser.id },
                  data: updateData as any, // 使用 any 暫時繞過類型檢查，直到 Prisma Client 重新生成
                })
              } catch (updateError: any) {
                // 如果更新失敗（可能是因為 image 欄位不存在），只更新 name
                if (updateError?.message?.includes('image')) {
                  dbUser = await prisma.user.update({
                    where: { id: dbUser.id },
                    data: {
                      name: updateData.name || dbUser.name,
                    },
                  })
                } else {
                  throw updateError
                }
              }
            }
          }

          // 將資料庫中的使用者 ID 加入 user 物件
          user.id = dbUser.id
          // #region agent log
          if (process.env.NODE_ENV === 'development') {
            fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'nextauth/route.ts:125',message:'OAuth signIn successful',data:{provider:account.provider,userId:dbUser.id,email:dbUser.email},timestamp:Date.now(),sessionId:'debug-session',runId:'oauth-test',hypothesisId:'A'})}).catch(()=>{});
          }
          // #endregion
        } catch (error) {
          // #region agent log
          if (process.env.NODE_ENV === 'development') {
            fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'nextauth/route.ts:128',message:'OAuth signIn error',data:{provider:account.provider,error:error instanceof Error?error.message:String(error),stack:error instanceof Error?error.stack:undefined},timestamp:Date.now(),sessionId:'debug-session',runId:'oauth-test',hypothesisId:'A'})}).catch(()=>{});
          }
          // #endregion
          console.error(`${account.provider} OAuth 登入錯誤:`, error)
          return false
        }
      }
      return true
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async jwt({ token, user, account }: { token: any; user?: any; account?: any }) {
      // 第一次登入時，將使用者資訊加入 token
      if (user) {
        token.id = user.id
        token.email = user.email
        token.name = user.name
        token.image = user.image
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
        session.user.image = token.image as string | null
      }
      return session
    },
  },
}

export const { handlers, signIn, signOut, auth } = NextAuth(authConfig)

// 匯出 GET 和 POST handlers
export const { GET, POST } = handlers

