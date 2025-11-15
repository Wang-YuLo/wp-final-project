import { ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

type MysticLayoutProps = {
  children: ReactNode
}

const MysticLayout = ({ children }: MysticLayoutProps) => {
  const { user, logout } = useAuth()

  return (
    <div className="mystic-shell">
      <div className="mystic-bg" />
      <div className="mystic-glow mystic-glow--one" />
      <div className="mystic-glow mystic-glow--two" />

      <header className="mystic-header">
        <Link to={user ? '/dashboard' : '/login'} className="mystic-brand">
          ARG MYSTIQUE
        </Link>

        <nav className="mystic-nav">
          {user ? (
            <>
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  isActive ? 'mystic-nav__link active' : 'mystic-nav__link'
                }
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/create"
                className={({ isActive }) =>
                  isActive ? 'mystic-nav__link active' : 'mystic-nav__link'
                }
              >
                建立 Game
              </NavLink>
              <button className="mystic-nav__button" onClick={logout} type="button">
                登出
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  isActive ? 'mystic-nav__link active' : 'mystic-nav__link'
                }
              >
                登入
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) =>
                  isActive ? 'mystic-nav__link active' : 'mystic-nav__link'
                }
              >
                註冊
              </NavLink>
            </>
          )}
        </nav>
      </header>

      <main className="mystic-main">
        <section className="mystic-stage">
          <div className="mystic-gift">
            <div className="mystic-gift__lid" />
            <div className="mystic-gift__box" />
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

export default MysticLayout
import { ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

type MysticLayoutProps = {
  children: ReactNode
}

const MysticLayout = ({ children }: MysticLayoutProps) => {
  const { user, logout } = useAuth()

  return (
    <div className="mystic-shell">
      <div className="mystic-bg" />
      <div className="mystic-glow mystic-glow--one" />
      <div className="mystic-glow mystic-glow--two" />

      <header className="mystic-header">
        <Link to={user ? '/dashboard' : '/login'} className="mystic-brand">
          ARG MYSTIQUE
        </Link>

        <nav className="mystic-nav">
          {user ? (
            <>
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  isActive ? 'mystic-nav__link active' : 'mystic-nav__link'
                }
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/create"
                className={({ isActive }) =>
                  isActive ? 'mystic-nav__link active' : 'mystic-nav__link'
                }
              >
                建立 Game
              </NavLink>
              <button className="mystic-nav__button" onClick={logout} type="button">
                登出
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  isActive ? 'mystic-nav__link active' : 'mystic-nav__link'
                }
              >
                登入
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) =>
                  isActive ? 'mystic-nav__link active' : 'mystic-nav__link'
                }
              >
                註冊
              </NavLink>
            </>
          )}
        </nav>
      </header>

      <main className="mystic-main">
        <section className="mystic-stage">
          <div className="mystic-gift">
            <div className="mystic-gift__lid" />
            <div className="mystic-gift__box" />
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

export default MysticLayout

