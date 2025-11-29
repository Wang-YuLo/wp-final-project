'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'

type MysticLayoutProps = {
  children: ReactNode
}

export default function MysticLayout({ children }: MysticLayoutProps) {
  const { data: session } = useSession()
  const pathname = usePathname()
  const user = session?.user

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/login' })
  }

  return (
    <div className="mystic-shell">
      <div className="mystic-bg" />
      <div className="mystic-glow mystic-glow--one" />
      <div className="mystic-glow mystic-glow--two" />

      <header className="mystic-header">
        <Link href={user ? '/dashboard' : '/login'} className="mystic-brand">
          ARG MYSTIQUE
        </Link>

        <nav className="mystic-nav">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className={pathname === '/dashboard' ? 'mystic-nav__link active' : 'mystic-nav__link'}
              >
                Dashboard
              </Link>
              <Link
                href="/create"
                className={pathname === '/create' ? 'mystic-nav__link active' : 'mystic-nav__link'}
              >
                建立 Game
              </Link>
              <button className="mystic-nav__button" onClick={handleLogout} type="button">
                登出
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={pathname === '/login' ? 'mystic-nav__link active' : 'mystic-nav__link'}
              >
                登入
              </Link>
              <Link
                href="/register"
                className={pathname === '/register' ? 'mystic-nav__link active' : 'mystic-nav__link'}
              >
                註冊
              </Link>
            </>
          )}
        </nav>
      </header>

      <main className="mystic-main">
        <section className="mystic-stage">
          <div className="mystic-gift">
            <div className="mystic-gift__lid">
              <div className="mystic-gift__ribbon mystic-gift__ribbon--lid" />
            </div>
            <div className="mystic-gift__box">
              <div className="mystic-gift__ribbon mystic-gift__ribbon--vertical" />
              <div className="mystic-gift__ribbon mystic-gift__ribbon--horizontal" />
            </div>
            <div className="mystic-gift__spark mystic-gift__spark--top" />
            <div className="mystic-gift__spark mystic-gift__spark--left" />
            <div className="mystic-gift__spark mystic-gift__spark--right" />
          </div>
          <div className="mystic-stage__glow" />
        </section>

        <div className="mystic-content">{children}</div>
      </main>
    </div>
  )
}

