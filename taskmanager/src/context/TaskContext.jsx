import { createContext, useContext, useEffect, useState } from "react"

const TaskContext = createContext(null)

function readTasks() {
  try {
    const saved = localStorage.getItem("tasks")
    const parsed = saved ? JSON.parse(saved) : []
    return Array.isArray(parsed) ? parsed.map(task => ({
      category: "Личное",
      hasDeadline: Boolean(task.dueDate),
      dueDate: task.dueDate || "",
      dueTime: task.dueTime || "",
      repeatDays: [],
      ...task,
    })) : []
  } catch {
    return []
  }
}

const DAY_MS = 24 * 60 * 60 * 1000

function getNextRepeatDate(task) {
  if (!Array.isArray(task.repeatDays) || task.repeatDays.length === 0) return ""
  const today = new Date()
  today.setHours(12, 0, 0, 0)
  const due = task.dueDate ? new Date(`${task.dueDate}T12:00:00`) : today
  const base = due > today ? due : today
  const selected = new Set(task.repeatDays.map(Number))
  for (let offset = 1; offset <= 7; offset += 1) {
    const candidate = new Date(base.getTime() + offset * DAY_MS)
    if (selected.has(candidate.getDay())) {
      const year = candidate.getFullYear()
      const month = String(candidate.getMonth() + 1).padStart(2, "0")
      const day = String(candidate.getDate()).padStart(2, "0")
      return `${year}-${month}-${day}`
    }
  }
  return ""
}

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState(readTasks)

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks))
  }, [tasks])

  function addTask(taskData) {
    const newTask = {
      id: Date.now() + Math.random(),
      title: taskData.title.trim(),
      priority: taskData.priority,
      category: taskData.category || "Личное",
      hasDeadline: Boolean(taskData.hasDeadline),
      dueDate: taskData.hasDeadline ? taskData.dueDate : "",
      dueTime: taskData.hasDeadline ? taskData.dueTime : "",
      repeatDays: taskData.repeatDays || [],
      completed: false,
    }
    setTasks(current => [...current, newTask])
  }

  function deleteTask(id) {
    setTasks(current => current.filter(task => task.id !== id))
  }

  function toggleTask(id) {
    setTasks(current => {
      const target = current.find(task => task.id === id)
      if (!target) return current
      const completing = !target.completed
      const updated = current.map(task => task.id === id ? { ...task, completed: completing } : task)
      if (!completing || !target.repeatDays?.length) return updated

      const nextDate = getNextRepeatDate(target)
      const nextTask = {
        ...target,
        id: Date.now() + Math.random(),
        completed: false,
        dueDate: target.hasDeadline ? nextDate : "",
        dueTime: target.hasDeadline ? target.dueTime : "",
      }
      return [...updated, nextTask]
    })
  }

  function updateTask(id, changes) {
    setTasks(current => current.map(task => task.id === id ? {
      ...task,
      ...changes,
      hasDeadline: Boolean(changes.hasDeadline),
      dueDate: changes.hasDeadline ? changes.dueDate : "",
      dueTime: changes.hasDeadline ? changes.dueTime : "",
      repeatDays: changes.repeatDays || [],
    } : task))
  }

  return <TaskContext.Provider value={{ tasks, addTask, deleteTask, toggleTask, updateTask }}>{children}</TaskContext.Provider>
}

export function useTasks() {
  const context = useContext(TaskContext)
  if (!context) throw new Error("useTasks должен использоваться внутри TaskProvider")
  return context
}
