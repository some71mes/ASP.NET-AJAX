import { useState } from "react"
import { useTasks } from "../context/TaskContext"
import FavoriteButton from "./FavoriteButton"

function TaskItem({ task }) {
  const { deleteTask, toggleTask, updateTask } = useTasks()
  const [isEditing, setIsEditing] = useState(false)
  const [newTitle, setNewTitle] = useState(task.title)

  function handleSave() {
    if (!newTitle.trim()) return
    updateTask(task.id, newTitle.trim())
    setIsEditing(false)
  }

  return (
    <article className={`task-item${task.completed ? ' is-completed' : ''}`}>
      <button
        className={`completion-toggle${task.completed ? ' checked' : ''}`}
        onClick={() => toggleTask(task.id)}
        aria-label={task.completed ? 'Вернуть задачу в активные' : 'Отметить выполненной'}
        title={task.completed ? 'Вернуть в активные' : 'Отметить выполненной'}
      >{task.completed ? '✓' : ''}</button>
      <div className="task-main">
        {isEditing ? (
          <form className="edit-form" onSubmit={(e) => { e.preventDefault(); handleSave() }}>
            <input autoFocus value={newTitle} onChange={e => setNewTitle(e.target.value)} />
            <button className="button button-primary small" type="submit">Сохранить</button>
            <button className="button button-quiet small" type="button" onClick={() => { setNewTitle(task.title); setIsEditing(false) }}>Отмена</button>
          </form>
        ) : (
          <>
            <span className={`task-title${task.completed ? ' completed' : ''}`}>{task.title}</span>
            <div className="task-meta">
              <span className={`priority priority-${task.priority}`}>{task.priority} приоритет</span>
              <span className="task-state">{task.completed ? 'Выполнена' : 'В процессе'}</span>
            </div>
          </>
        )}
      </div>
      {!isEditing && (
        <div className="task-actions">
          <FavoriteButton taskId={task.id} />
          <button className="icon-button" onClick={() => { setNewTitle(task.title); setIsEditing(true) }} title="Изменить задачу" aria-label="Изменить задачу">🖍</button>
          <button className="icon-button danger" onClick={() => deleteTask(task.id)} title="Удалить задачу" aria-label="Удалить задачу">×</button>
        </div>
      )}
    </article>
  )
}

export default TaskItem
