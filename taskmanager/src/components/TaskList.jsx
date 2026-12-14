import TaskItem from "./TaskItem"

function TaskList({ tasks }) {
  if (tasks.length === 0) {
    return <div className="empty-inline"><span>✓</span><p>Задачи не найдены</p><small>Попробуйте изменить фильтр или поисковый запрос.</small></div>
  }
  return <div className="task-list">{tasks.map(task => <TaskItem key={task.id} task={task} />)}</div>
}

export default TaskList
