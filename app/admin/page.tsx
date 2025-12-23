'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import Link from 'next/link'

type User = {
  id: string
  email: string
  name: string | null
  image: string | null
  createdAt: string
  hasPassword: boolean
  isOAuth: boolean
  gameCount: number
}

type AdminData = {
  users: User[]
  totalUsers: number
  totalGames: number
}

export default function AdminPage() {
  const { data: session, status } = useSession()
  const [adminData, setAdminData] = useState<AdminData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchAdminData() {
      try {
        const response = await fetch('/api/admin/users')
        
        if (!response.ok) {
          if (response.status === 403) {
            setError('權限不足，僅管理員可訪問此頁面')
          } else if (response.status === 401) {
            setError('請先登入')
          } else {
            setError('載入資料失敗，請稍後再試')
          }
          return
        }

        const data = await response.json()
        setAdminData(data)
      } catch (error) {
        console.error('取得管理資料錯誤:', error)
        setError('載入資料失敗，請稍後再試')
      } finally {
        setLoading(false)
      }
    }

    if (status === 'authenticated' && session) {
      fetchAdminData()
    } else if (status === 'unauthenticated') {
      setError('請先登入')
      setLoading(false)
    }
  }, [status, session])

  if (status === 'loading' || loading) {
    return (
      <div className="route-loader">
        <div className="route-loader__orb" />
        <p>載入管理資料中...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="form-panel">
        <div className="form-panel__header">
          <h1 className="form-panel__title">後台管理</h1>
          <div className="form__alert">{error}</div>
          {error === '請先登入' && (
            <Link href="/login" className="form__submit" style={{ marginTop: '1rem', display: 'inline-block' }}>
              前往登入
            </Link>
          )}
        </div>
      </div>
    )
  }

  if (!adminData) {
    return (
      <div className="form-panel">
        <div className="form-panel__header">
          <h1 className="form-panel__title">後台管理</h1>
          <p className="form-panel__subtitle">無法載入資料</p>
        </div>
      </div>
    )
  }

  return (
    <div className="board">
      <div className="board__header">
        <h1>後台管理系統</h1>
        <p>查看所有註冊用戶及其遊戲統計</p>
        <Link className="board__cta" href="/dashboard">
          返回 Dashboard
        </Link>
      </div>

      {/* 統計資訊 */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '1rem', 
        marginBottom: '2rem' 
      }}>
        <div style={{
          backgroundColor: '#1a0f28',
          padding: '1.5rem',
          borderRadius: '8px',
          border: '1px solid #8f76ff',
        }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#d6c2ff', marginBottom: '0.5rem' }}>
            {adminData.totalUsers}
          </div>
          <div style={{ color: '#b896ff', fontSize: '0.9rem' }}>總用戶數</div>
        </div>
        <div style={{
          backgroundColor: '#1a0f28',
          padding: '1.5rem',
          borderRadius: '8px',
          border: '1px solid #8f76ff',
        }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#d6c2ff', marginBottom: '0.5rem' }}>
            {adminData.totalGames}
          </div>
          <div style={{ color: '#b896ff', fontSize: '0.9rem' }}>總遊戲數</div>
        </div>
      </div>

      {/* 用戶列表 */}
      <div style={{ marginTop: '2rem' }}>
        <h2 style={{ 
          fontSize: '1.5rem', 
          fontWeight: 'bold', 
          color: '#d6c2ff', 
          marginBottom: '1rem',
          borderBottom: '2px solid #8f76ff',
          paddingBottom: '0.5rem'
        }}>
          用戶列表
        </h2>

        {adminData.users.length === 0 ? (
          <div className="board__empty">
            <h2>目前還沒有用戶</h2>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {adminData.users.map((user) => (
              <div
                key={user.id}
                className="board-card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '1.5rem',
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                    {user.image && (
                      <img
                        src={user.image}
                        alt={user.name || user.email}
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '50%',
                          objectFit: 'cover',
                        }}
                      />
                    )}
                    <div>
                      <h3 style={{ 
                        fontSize: '1.1rem', 
                        fontWeight: 'bold', 
                        color: '#f4f3ff',
                        marginBottom: '0.25rem'
                      }}>
                        {user.name || '未設定名稱'}
                      </h3>
                      <div style={{ 
                        fontSize: '0.9rem', 
                        color: '#b896ff',
                        marginBottom: '0.25rem'
                      }}>
                        {user.email}
                      </div>
                      <div style={{ 
                        fontSize: '0.8rem', 
                        color: '#8f76ff',
                        display: 'flex',
                        gap: '0.75rem',
                        alignItems: 'center',
                        flexWrap: 'wrap'
                      }}>
                        <span>
                          註冊時間：{new Date(user.createdAt).toLocaleString('zh-TW')}
                        </span>
                        <span style={{
                          padding: '0.25rem 0.5rem',
                          borderRadius: '4px',
                          backgroundColor: user.isOAuth ? '#8f76ff33' : '#b896ff33',
                          color: user.isOAuth ? '#8f76ff' : '#b896ff',
                        }}>
                          {user.isOAuth ? 'OAuth 登入' : 'Email 登入'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div style={{
                  textAlign: 'right',
                  paddingLeft: '1rem',
                  borderLeft: '1px solid #8f76ff33',
                }}>
                  <div style={{ 
                    fontSize: '2rem', 
                    fontWeight: 'bold', 
                    color: '#d6c2ff',
                    marginBottom: '0.25rem'
                  }}>
                    {user.gameCount}
                  </div>
                  <div style={{ 
                    fontSize: '0.9rem', 
                    color: '#b896ff' 
                  }}>
                    個遊戲
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

