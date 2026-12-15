import { useState } from "react"
import { useTasks } from "../context/TaskContext"
import FavoriteButton from "./FavoriteButton"

const weekdays = [
  { value: 1, label: "Пн" }, { value: 2, label: "Вт" }, { value: 3, label: "Ср" },
  { value: 4, label: "Чт" }, { value: 5, label: "Пт" }, { value: 6, label: "Сб" }, { value: 0, label: "Вс" },
]

function formatDeadline(task) {
  if (!task.dueDate) return ""
  const [year, month, day] = task.dueDate.split("-").map(Number)
  const date = new Date(year, month - 1, day)
  const formatted = date.toLocaleDateString("ru-RU", { day: "numeric", month: "short" })
  return `${formatted}${task.dueTime ? `, ${task.dueTime}` : ""}`
}

function TaskItem({ task }) {
  const { deleteTask, toggleTask, updateTask } = useTasks()
  const [isEditing, setIsEditing] = useState(false)
  const [newTitle, setNewTitle] = useState(task.title)
  const [priority, setPriority] = useState(task.priority)
  const [category, setCategory] = useState(task.category || "Личное")
  const [hasDeadline, setHasDeadline] = useState(Boolean(task.hasDeadline || task.dueDate))
  const [dueDate, setDueDate] = useState(task.dueDate || "")
  const [dueTime, setDueTime] = useState(task.dueTime || "")
  const [repeatDays, setRepeatDays] = useState(task.repeatDays || [])

  function toggleDay(day) {
    setRepeatDays(current => current.includes(day) ? current.filter(value => value !== day) : [...current, day])
  }

  function startEditing() {
    setNewTitle(task.title)
    setPriority(task.priority)
    setCategory(task.category || "Личное")
    setHasDeadline(Boolean(task.hasDeadline || task.dueDate))
    setDueDate(task.dueDate || "")
    setDueTime(task.dueTime || "")
    setRepeatDays(task.repeatDays || [])
    setIsEditing(true)
  }

  function handleSave() {
    if (!newTitle.trim() || (hasDeadline && !dueDate)) return
    updateTask(task.id, { title: newTitle.trim(), priority, category, hasDeadline, dueDate, dueTime, repeatDays })
    setIsEditing(false)
  }

  const today = new Date()
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`
  const overdue = task.dueDate && !task.completed && task.dueDate < todayKey

  return (
    <article className={`task-item${task.completed ? ' is-completed' : ''}`}>
      <button className={`completion-toggle${task.completed ? ' checked' : ''}`} onClick={() => toggleTask(task.id)} aria-label={task.completed ? 'Вернуть задачу в активные' : 'Отметить выполненной'} title={task.completed ? 'Вернуть в активные' : 'Отметить выполненной'}>{task.completed ? '✓' : ''}</button>
      <div className="task-main">
        {isEditing ? (
          <div className="task-edit-panel">
            <form className="edit-form" onSubmit={e => { e.preventDefault(); handleSave() }}>
              <input autoFocus value={newTitle} onChange={e => setNewTitle(e.target.value)} aria-label="Название задачи" />
              <select value={priority} onChange={e => setPriority(e.target.value)} aria-label="Приоритет"><option>Низкий</option><option>Средний</option><option>Высокий</option></select>
              <select value={category} onChange={e => setCategory(e.target.value)} aria-label="Категория"><option>Личное</option><option>Работа</option><option>Учёба</option></select>
              <label className="toggle-label"><input type="checkbox" checked={hasDeadline} onChange={e => setHasDeadline(e.target.checked)} /> Дедлайн</label>
              {hasDeadline && <div className="date-fields"><input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} required /><input type="time" value={dueTime} onChange={e => setDueTime(e.target.value)} /></div>}
              <div className="edit-repeat"><span className="field-label">Повторять:</span><div className="weekday-picker">{weekdays.map(day => <button key={day.value} type="button" className={`weekday-chip${repeatDays.includes(day.value) ? " selected" : ""}`} onClick={() => toggleDay(day.value)}>{day.label}</button>)}</div></div>
              <div className="edit-actions"><button className="button button-primary small" type="submit" disabled={!newTitle.trim() || (hasDeadline && !dueDate)}>Сохранить</button><button className="button button-quiet small" type="button" onClick={() => setIsEditing(false)}>Отмена</button></div>
            </form>
          </div>
        ) : (
          <>
            <span className={`task-title${task.completed ? ' completed' : ''}`}>{task.title}</span>
            <div className="task-meta">
              <span className={`priority priority-${task.priority}`}>{task.priority} приоритет</span>
              <span className={`category-tag category-${task.category === "Работа" ? "work" : task.category === "Учёба" ? "study" : "personal"}`}>{task.category || "Личное"}</span>
              {task.dueDate && <span className={`deadline-tag${overdue ? " overdue" : ""}`}>◷ {formatDeadline(task)}{overdue ? " · Просрочено" : ""}</span>}
              {task.repeatDays?.length > 0 && <span className="repeat-tag">↻ {task.repeatDays.slice().sort((a, b) => weekdays.findIndex(day => day.value === a) - weekdays.findIndex(day => day.value === b)).map(day => weekdays.find(item => item.value === day)?.label).join(", ")}</span>}
              <span className="task-state">{task.completed ? 'Выполнена' : 'В процессе'}</span>
            </div>
          </>
        )}
      </div>
      {!isEditing && <div className="task-actions">
        <FavoriteButton taskId={task.id} />
        <button className="icon-button" onClick={startEditing} title="Изменить задачу" aria-label="Изменить задачу">🖍</button>
        <button className="icon-button danger" onClick={() => deleteTask(task.id)} title="Удалить задачу" aria-label="Удалить задачу">×</button>
      </div>}
    </article>
  )
}

export default TaskItem
