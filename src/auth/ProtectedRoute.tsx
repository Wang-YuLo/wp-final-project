import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './AuthContext'

type ProtectedRouteProps = {
  redirectTo?: string
}

const ProtectedRoute = ({ redirectTo = '/login' }: ProtectedRouteProps) => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="route-loader">
        <div className="route-loader__orb" />
        <p>初始化靈感中...</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to={redirectTo} replace />
  }

  return <Outlet />
}

export default ProtectedRoute
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './AuthContext'

type ProtectedRouteProps = {
  redirectTo?: string
}

const ProtectedRoute = ({ redirectTo = '/login' }: ProtectedRouteProps) => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="route-loader">
        <div className="route-loader__orb" />
        <p>初始化靈感中...</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to={redirectTo} replace />
  }

  return <Outlet />
}

export default ProtectedRoute

