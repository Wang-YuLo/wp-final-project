import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

const DashboardPage = () => {
  const { user, getUserGames } = useAuth()
  const games = getUserGames()

  return (
    <div className="board">
      <div className="board__header">
        <h1>歡迎回來，{user?.name}！</h1>
        <p>這裡是你的謎團控制室，所有待啟動的 Game 都在這裡靜靜等待。</p>
        <Link className="board__cta" to="/create">
          建立新的 Game
        </Link>
      </div>

      {games.length === 0 ? (
        <div className="board__empty">
          <h2>目前還沒有 Game</h2>
          <p>點擊「建立新的 Game」開始設計你的第一個實境解謎旅程。</p>
        </div>
      ) : (
        <ul className="board__list">
          {games.map((game) => (
            <li key={game.id} className="board-card">
              <div className="board-card__meta">
                <span className="board-card__tagline">{game.tagline}</span>
                <span className="board-card__timestamp">
                  建立於 {new Date(game.createdAt).toLocaleString()}
                </span>
              </div>
              <h3>{game.title}</h3>
              <p>{game.description}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default DashboardPage
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

const DashboardPage = () => {
  const { user, getUserGames } = useAuth()
  const games = getUserGames()

  return (
    <div className="board">
      <div className="board__header">
        <h1>歡迎回來，{user?.name}！</h1>
        <p>這裡是你的謎團控制室，所有待啟動的 Game 都在這裡靜靜等待。</p>
        <Link className="board__cta" to="/create">
          建立新的 Game
        </Link>
      </div>

      {games.length === 0 ? (
        <div className="board__empty">
          <h2>目前還沒有 Game</h2>
          <p>點擊「建立新的 Game」開始設計你的第一個實境解謎旅程。</p>
        </div>
      ) : (
        <ul className="board__list">
          {games.map((game) => (
            <li key={game.id} className="board-card">
              <div className="board-card__meta">
                <span className="board-card__tagline">{game.tagline}</span>
                <span className="board-card__timestamp">
                  建立於 {new Date(game.createdAt).toLocaleString()}
                </span>
              </div>
              <h3>{game.title}</h3>
              <p>{game.description}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default DashboardPage

