import { createContext, useContext, useEffect, useState } from "react"

const TaskContext = createContext(null)

function readTasks() {
  try {
    const saved = localStorage.getItem("tasks")
    const parsed = saved ? JSON.parse(saved) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState(readTasks)

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks))
  }, [tasks])

  function addTask(title, priority) {
    const newTask = { id: Date.now(), title: title.trim(), priority, completed: false }
    setTasks(current => [...current, newTask])
  }
  function deleteTask(id) {
    setTasks(current => current.filter(task => task.id !== id))
  }
  function toggleTask(id) {
    setTasks(current => current.map(task => task.id === id ? { ...task, completed: !task.completed } : task))
  }
  function updateTask(id, newTitle) {
    setTasks(current => current.map(task => task.id === id ? { ...task, title: newTitle } : task))
  }

  return <TaskContext.Provider value={{ tasks, addTask, deleteTask, toggleTask, updateTask }}>{children}</TaskContext.Provider>
}

export function useTasks() {
  const context = useContext(TaskContext)
  if (!context) throw new Error("useTasks должен использоваться внутри TaskProvider")
  return context
}
