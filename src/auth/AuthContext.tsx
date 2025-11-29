import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

type User = {
  id: string
  name: string
  email: string
  password: string
}

export type Game = {
  id: string
  title: string
  tagline: string
  description: string
  ownerId: string
  createdAt: string
}

type AuthContextValue = {
  user: User | null
  games: Game[]
  loading: boolean
  register: (input: Omit<User, 'id'>) => Promise<void>
  login: (input: { email: string; password: string }) => Promise<void>
  logout: () => void
  createGame: (input: Omit<Game, 'id' | 'ownerId' | 'createdAt'>) => Promise<void>
  getUserGames: (ownerId?: string) => Game[]
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const USERS_KEY = 'mystery-auth-users'
const SESSION_KEY = 'mystery-auth-session'
const GAMES_KEY = 'mystery-auth-games'

const loadFromStorage = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

const persistToStorage = <T,>(key: string, value: T) => {
  localStorage.setItem(key, JSON.stringify(value))
}

const generateId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `id-${Math.random().toString(36).slice(2, 11)}`
}

type AuthProviderProps = {
  children: ReactNode
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const existingUsers = loadFromStorage<User[]>(USERS_KEY, [])
    const existingGames = loadFromStorage<Game[]>(GAMES_KEY, [])
    const sessionUserId = loadFromStorage<string | null>(SESSION_KEY, null)

    setUsers(existingUsers)
    setGames(existingGames)
    if (sessionUserId) {
      const found = existingUsers.find((candidate) => candidate.id === sessionUserId) ?? null
      setUser(found)
    }
    setLoading(false)
  }, [])

  const register = useCallback(
    async (input: Omit<User, 'id'>) => {
      const { email, name, password } = input
      const normalizedEmail = email.trim().toLowerCase()
      const emailTaken = users.some((existing) => existing.email === normalizedEmail)
      if (emailTaken) {
        throw new Error('這個 Email 已經註冊過了')
      }

      const newUser: User = {
        id: generateId(),
        name: name.trim(),
        email: normalizedEmail,
        password,
      }

      const nextUsers = [...users, newUser]
      setUsers(nextUsers)
      persistToStorage(USERS_KEY, nextUsers)
    },
    [users],
  )

  const login = useCallback(
    async (input: { email: string; password: string }) => {
      const { email, password } = input
      const normalizedEmail = email.trim().toLowerCase()
      const candidate = users.find(
        (existing) => existing.email === normalizedEmail && existing.password === password,
      )

      if (!candidate) {
        throw new Error('Email 或密碼錯誤')
      }

      setUser(candidate)
      persistToStorage(SESSION_KEY, candidate.id)
    },
    [users],
  )

  const logout = useCallback(() => {
    setUser(null)
    try {
      localStorage.removeItem(SESSION_KEY)
    } catch {
      persistToStorage(SESSION_KEY, null)
    }
  }, [])

  const createGame = useCallback(
    async (input: Omit<Game, 'id' | 'ownerId' | 'createdAt'>) => {
      if (!user) {
        throw new Error('尚未登入')
      }

      const newGame: Game = {
        id: generateId(),
        ownerId: user.id,
        createdAt: new Date().toISOString(),
        ...input,
      }

      const nextGames = [newGame, ...games]
      setGames(nextGames)
      persistToStorage(GAMES_KEY, nextGames)
    },
    [games, user],
  )

  const getUserGames = useCallback(
    (ownerId?: string) => {
      const targetOwner = ownerId ?? user?.id
      if (!targetOwner) {
        return []
      }
      return games.filter((game) => game.ownerId === targetOwner)
    },
    [games, user],
  )

  const value = useMemo(
    () => ({
      user,
      games,
      loading,
      register,
      login,
      logout,
      createGame,
      getUserGames,
    }),
    [createGame, games, getUserGames, loading, login, logout, register, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth 必須在 AuthProvider 中使用')
  }
  return context
}
import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

type User = {
  id: string
  name: string
  email: string
  password: string
}

export type Game = {
  id: string
  title: string
  tagline: string
  description: string
  ownerId: string
  createdAt: string
}

type AuthContextValue = {
  user: User | null
  games: Game[]
  loading: boolean
  register: (input: Omit<User, 'id'>) => Promise<void>
  login: (input: { email: string; password: string }) => Promise<void>
  logout: () => void
  createGame: (input: Omit<Game, 'id' | 'ownerId' | 'createdAt'>) => Promise<void>
  getUserGames: (ownerId?: string) => Game[]
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const USERS_KEY = 'mystery-auth-users'
const SESSION_KEY = 'mystery-auth-session'
const GAMES_KEY = 'mystery-auth-games'

const loadFromStorage = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

const persistToStorage = <T,>(key: string, value: T) => {
  localStorage.setItem(key, JSON.stringify(value))
}

const generateId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `id-${Math.random().toString(36).slice(2, 11)}`
}

type AuthProviderProps = {
  children: ReactNode
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const existingUsers = loadFromStorage<User[]>(USERS_KEY, [])
    const existingGames = loadFromStorage<Game[]>(GAMES_KEY, [])
    const sessionUserId = loadFromStorage<string | null>(SESSION_KEY, null)

    setUsers(existingUsers)
    setGames(existingGames)
    if (sessionUserId) {
      const found = existingUsers.find((candidate) => candidate.id === sessionUserId) ?? null
      setUser(found)
    }
    setLoading(false)
  }, [])

  const register = useCallback(
    async (input: Omit<User, 'id'>) => {
      const { email, name, password } = input
      const normalizedEmail = email.trim().toLowerCase()
      const emailTaken = users.some((existing) => existing.email === normalizedEmail)
      if (emailTaken) {
        throw new Error('這個 Email 已經註冊過了')
      }

      const newUser: User = {
        id: generateId(),
        name: name.trim(),
        email: normalizedEmail,
        password,
      }

      const nextUsers = [...users, newUser]
      setUsers(nextUsers)
      persistToStorage(USERS_KEY, nextUsers)
    },
    [users],
  )

  const login = useCallback(
    async (input: { email: string; password: string }) => {
      const { email, password } = input
      const normalizedEmail = email.trim().toLowerCase()
      const candidate = users.find(
        (existing) => existing.email === normalizedEmail && existing.password === password,
      )

      if (!candidate) {
        throw new Error('Email 或密碼錯誤')
      }

      setUser(candidate)
      persistToStorage(SESSION_KEY, candidate.id)
    },
    [users],
  )

  const logout = useCallback(() => {
    setUser(null)
    try {
      localStorage.removeItem(SESSION_KEY)
    } catch {
      persistToStorage(SESSION_KEY, null)
    }
  }, [])

  const createGame = useCallback(
    async (input: Omit<Game, 'id' | 'ownerId' | 'createdAt'>) => {
      if (!user) {
        throw new Error('尚未登入')
      }

      const newGame: Game = {
        id: generateId(),
        ownerId: user.id,
        createdAt: new Date().toISOString(),
        ...input,
      }

      const nextGames = [newGame, ...games]
      setGames(nextGames)
      persistToStorage(GAMES_KEY, nextGames)
    },
    [games, user],
  )

  const getUserGames = useCallback(
    (ownerId?: string) => {
      const targetOwner = ownerId ?? user?.id
      if (!targetOwner) {
        return []
      }
      return games.filter((game) => game.ownerId === targetOwner)
    },
    [games, user],
  )

  const value = useMemo(
    () => ({
      user,
      games,
      loading,
      register,
      login,
      logout,
      createGame,
      getUserGames,
    }),
    [createGame, games, getUserGames, loading, login, logout, register, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth 必須在 AuthProvider 中使用')
  }
  return context
}

