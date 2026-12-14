import { useState } from "react"
import { useTasks } from "../context/TaskContext"

function TaskForm() {
  const { addTask } = useTasks()
  const [title, setTitle] = useState("")
  const [priority, setPriority] = useState("Средний")

  function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim()) return
    addTask(title, priority)
    setTitle("")
    setPriority("Средний")
  }

  return (
    <form onSubmit={handleSubmit} className="task-form">
      <div className="task-input-wrap"><span>＋</span><input type="text" placeholder="Например, подготовить презентацию..." value={title} onChange={e => setTitle(e.target.value)} aria-label="Название новой задачи" /></div>
      <select value={priority} onChange={e => setPriority(e.target.value)} aria-label="Приоритет задачи">
        <option value="Низкий">Низкий приоритет</option>
        <option value="Средний">Средний приоритет</option>
        <option value="Высокий">Высокий приоритет</option>
      </select>
      <button className="button button-primary" type="submit" disabled={!title.trim()}>Добавить задачу <span>↗</span></button>
    </form>
  )
}

export default TaskForm
