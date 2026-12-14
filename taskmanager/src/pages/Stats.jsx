import { useTasks } from "../context/TaskContext"
import { useFavorites } from "../context/FavoriteContext"

function Stats() {
  const { tasks } = useTasks()
  const { favoriteIds } = useFavorites()
  const completed = tasks.filter(task => task.completed).length
  const active = tasks.length - completed
  const stats = [
    { label: "Всего задач", value: tasks.length, icon: "▤", note: "Все ваши задачи", tone: "blue" },
    { label: "Активные", value: active, icon: "◷", note: "Ещё предстоит сделать", tone: "green" },
    { label: "Выполненные", value: completed, icon: "✓", note: "Уже готово", tone: "yellow" },
    { label: "Избранное", value: tasks.filter(task => favoriteIds.includes(task.id)).length, icon: "☆", note: "Отмечено звёздочкой", tone: "red" },
  ]
  const progress = tasks.length ? Math.round(completed / tasks.length * 100) : 0
  return (
    <main className="page-container">
      <section className="page-heading">
        <div>
          <p className="eyebrow">ОБЗОР ПРОДУКТИВНОСТИ</p>
          <h1>Статистика</h1>
          <p className="page-description">Небольшой обзор того, как продвигаются ваши дела.</p>
        </div>
      </section>
      <section className="stats-grid">
        {stats.map(item => <article className="stat-card" key={item.label}>
          <div className={`stat-icon ${item.tone}`}>{item.icon}</div>
          <p>{item.label}</p><strong>{item.value}</strong><span>{item.note}</span>
        </article>)}
      </section>
      <section className="progress-card">
        <div className="progress-heading"><div><p className="eyebrow">ОБЩИЙ ПРОГРЕСС</p><h2>Выполнение задач</h2></div><strong>{progress}%</strong></div>
        <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
        <p className="progress-note">{completed} из {tasks.length} задач выполнено</p>
      </section>
    </main>
  )
}

export default Stats
