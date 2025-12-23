'use client'

import { useState, useEffect } from 'react'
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
  const [adminData, setAdminData] = useState<AdminData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [password, setPassword] = useState('')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [passwordError, setPasswordError] = useState<string | null>(null)

  // 檢查是否已經驗證過
  useEffect(() => {
    // 檢查 cookie 中是否有 admin_token
    const checkAuth = () => {
      const cookies = document.cookie.split(';')
      const adminToken = cookies.find(c => c.trim().startsWith('admin_token='))
      if (adminToken) {
        setIsAuthenticated(true)
        fetchAdminData()
      } else {
        setLoading(false)
      }
    }
    checkAuth()
  }, [])

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setVerifying(true)
    setPasswordError(null)

    try {
      const response = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        // 顯示更詳細的錯誤訊息
        let errorMessage = result.message || '密碼錯誤'
        
        // 如果是環境變數未設定，提供更清楚的提示
        if (result.message?.includes('未正確設定')) {
          errorMessage = '後台系統未正確設定。請檢查環境變數 ADMIN_PASSWORD_HASH 是否已設定，並重新啟動伺服器。'
        }
        
        setPasswordError(errorMessage)
        return
      }

      // 驗證成功，token 已經由伺服器設定在 cookie 中
      setIsAuthenticated(true)
      fetchAdminData()
    } catch (error) {
      console.error('驗證密碼錯誤:', error)
      setPasswordError('驗證失敗，請稍後再試')
    } finally {
      setVerifying(false)
    }
  }

  async function fetchAdminData() {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/users')
      
      if (!response.ok) {
        if (response.status === 401) {
          setIsAuthenticated(false)
          setError('請重新輸入密碼')
          // 清除 token
          document.cookie = 'admin_token=; path=/; max-age=0'
        } else {
          setError('載入資料失敗，請稍後再試')
        }
        return
      }

      const data = await response.json()
      setAdminData(data)
      setError(null)
    } catch (error) {
      console.error('取得管理資料錯誤:', error)
      setError('載入資料失敗，請稍後再試')
    } finally {
      setLoading(false)
    }
  }

  // 如果尚未驗證，顯示密碼輸入表單
  if (!isAuthenticated) {
    return (
      <div className="form-panel">
        <div className="form-panel__header">
          <h1 className="form-panel__title">後台管理系統</h1>
          <p className="form-panel__subtitle">請輸入後台管理密碼</p>
        </div>

        <form className="form" onSubmit={handlePasswordSubmit} noValidate>
          {passwordError && <div className="form__alert">{passwordError}</div>}
          
          <label className="form__field">
            <span>後台管理密碼</span>
            <input
              type="password"
              placeholder="請輸入後台管理密碼"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={verifying}
              autoFocus
            />
          </label>

          <button className="form__submit" type="submit" disabled={verifying || !password}>
            {verifying ? '驗證中...' : '驗證並進入後台'}
          </button>
        </form>

        <p className="form-panel__footer">
          <Link href="/dashboard">返回 Dashboard</Link>
        </p>
      </div>
    )
  }

  if (loading) {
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

