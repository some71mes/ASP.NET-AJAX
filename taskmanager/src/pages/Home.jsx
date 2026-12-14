import { useMemo, useState } from "react"
import TaskForm from "../components/TaskForm"
import TaskList from "../components/TaskList"
import { useTasks } from "../context/TaskContext"

function Home() {
  const { tasks } = useTasks()
  const [filter, setFilter] = useState("all")
  const [search, setSearch] = useState("")
  const filteredTasks = useMemo(() => tasks.filter(task => {
    const matchesFilter = filter === "all" ||
      (filter === "active" && !task.completed) ||
      (filter === "completed" && task.completed)
    return matchesFilter && task.title.toLowerCase().includes(search.toLowerCase())
  }), [tasks, filter, search])

  return (
    <main className="page-container">
      <section className="page-heading">
        <div>
          <p className="eyebrow">ВАШ РАБОЧИЙ ПРОЦЕСС</p>
          <h1>Мои задачи</h1>
          <p className="page-description">Соберите планы в одном месте и двигайтесь к результату.</p>
        </div>
        <span className="count-chip">{tasks.filter(task => !task.completed).length} активных</span>
      </section>
      <TaskForm />
      <section className="task-section">
        <div className="section-toolbar">
          <div className="filter-tabs" role="group" aria-label="Фильтр задач">
            {[["all", "Все задачи"], ["active", "Активные"], ["completed", "Выполненные"]].map(([value, label]) => (
              <button key={value} className={`filter-tab${filter === value ? " active" : ""}`} onClick={() => setFilter(value)}>{label}</button>
            ))}
          </div>
          <label className="search-box">
            <span>⌕</span>
            <input type="search" placeholder="Поиск задач..." value={search} onChange={e => setSearch(e.target.value)} />
            {search && <button type="button" onClick={() => setSearch("")} aria-label="Очистить поиск">×</button>}
          </label>
        </div>
        <div className="list-caption"><span>СПИСОК ЗАДАЧ</span><span>{filteredTasks.length} из {tasks.length}</span></div>
        <TaskList tasks={filteredTasks} />
      </section>
    </main>
  )
}

export default Home
