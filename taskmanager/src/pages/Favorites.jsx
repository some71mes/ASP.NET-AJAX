import { useTasks } from "../context/TaskContext"
import { useFavorites } from "../context/FavoriteContext"
import TaskList from "../components/TaskList"

function Favorites() {
  const { tasks } = useTasks()
  const { favoriteIds } = useFavorites()
  const favoriteTasks = tasks.filter(task => favoriteIds.includes(task.id))

  return (
    <main className="page-container">
      <section className="page-heading">
        <div>
          <p className="eyebrow">ВАША ПОДБОРКА</p>
          <h1>Избранное</h1>
          <p className="page-description">Задачи, к которым вы хотите быстро возвращаться.</p>
        </div>
        <span className="count-chip">{favoriteTasks.length} {favoriteTasks.length === 1 ? 'задача' : 'задач'}</span>
      </section>
      {favoriteTasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">☆</div>
          <h2>Пока здесь пусто</h2>
          <p>Добавляйте задачи в избранное с помощью звёздочки — они появятся на этой странице.</p>
        </div>
      ) : <TaskList tasks={favoriteTasks} />}
    </main>
  )
}

export default Favorites
