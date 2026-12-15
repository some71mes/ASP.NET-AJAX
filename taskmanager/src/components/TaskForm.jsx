import { useState } from "react"
import { useTasks } from "../context/TaskContext"

const weekdays = [
  { value: 1, label: "Пн" }, { value: 2, label: "Вт" }, { value: 3, label: "Ср" },
  { value: 4, label: "Чт" }, { value: 5, label: "Пт" }, { value: 6, label: "Сб" }, { value: 0, label: "Вс" },
]

function TaskForm() {
  const { addTask } = useTasks()
  const [title, setTitle] = useState("")
  const [priority, setPriority] = useState("Средний")
  const [category, setCategory] = useState("Личное")
  const [hasDeadline, setHasDeadline] = useState(false)
  const [dueDate, setDueDate] = useState("")
  const [dueTime, setDueTime] = useState("")
  const [repeatDays, setRepeatDays] = useState([])

  function toggleDay(day) {
    setRepeatDays(current => current.includes(day) ? current.filter(value => value !== day) : [...current, day])
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim()) return
    if (hasDeadline && !dueDate) return
    addTask({ title, priority, category, hasDeadline, dueDate, dueTime, repeatDays })
    setTitle("")
    setPriority("Средний")
    setCategory("Личное")
    setHasDeadline(false)
    setDueDate("")
    setDueTime("")
    setRepeatDays([])
  }

  return (
    <form onSubmit={handleSubmit} className="task-form task-form-expanded">
      <div className="task-form-main">
        <div className="task-input-wrap"><span>＋</span><input type="text" placeholder="Например, подготовить презентацию..." value={title} onChange={e => setTitle(e.target.value)} aria-label="Название новой задачи" /></div>
        <select value={priority} onChange={e => setPriority(e.target.value)} aria-label="Приоритет задачи">
          <option value="Низкий">Низкий приоритет</option>
          <option value="Средний">Средний приоритет</option>
          <option value="Высокий">Высокий приоритет</option>
        </select>
        <button className="button button-primary" type="submit" disabled={!title.trim() || (hasDeadline && !dueDate)}>Добавить задачу <span>↗</span></button>
      </div>

      <div className="task-options-grid">
        <label className="field-group">
          <span className="field-label">Категория</span>
          <select value={category} onChange={e => setCategory(e.target.value)}>
            <option>Личное</option><option>Работа</option><option>Учёба</option>
          </select>
        </label>
        <div className="field-group deadline-option">
          <label className="toggle-label"><input type="checkbox" checked={hasDeadline} onChange={e => setHasDeadline(e.target.checked)} /> <span>Установить дедлайн</span></label>
          {hasDeadline && <div className="date-fields">
            <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} required aria-label="Дата дедлайна" />
            <input type="time" value={dueTime} onChange={e => setDueTime(e.target.value)} aria-label="Время дедлайна" />
          </div>}
        </div>
        <div className="field-group repeat-option">
          <span className="field-label">Повторение</span>
          <div className="weekday-picker" role="group" aria-label="Дни повторения">
            {weekdays.map(day => <button key={day.value} type="button" className={`weekday-chip${repeatDays.includes(day.value) ? " selected" : ""}`} onClick={() => toggleDay(day.value)} aria-pressed={repeatDays.includes(day.value)}>{day.label}</button>)}
          </div>
          <small className="field-hint">Выберите дни недели или оставьте пустым</small>
        </div>
      </div>
    </form>
  )
}

export default TaskForm
