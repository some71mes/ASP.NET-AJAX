import { createContext, useContext, useState, useEffect } from "react";
const TaskContext = createContext();
export function TaskProvider({ children }) {
    const [tasks, setTasks] = useState(() => {
        const saved = localStorage.getItem('tasks');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }, [tasks]);

    function addTask(title, priority) {
        const newTask = {
            id: Date.now(),
            title: title,
            priority: priority,
            completed: false
        };
        setTasks([...tasks, newTask]);
    }
    function deleteTask(id) {
        setTasks(tasks.filter(task => task.id !== id));
    }
    function toggleTask(id) {
        setTasks(tasks.map(task =>
            task.id === id ? { ...task, completed: !task.completed }
                : task
        ));
    }
    function updateTask(id, newTitle) {
        setTasks(tasks.map(task => task.id === id ?
            { ...task, title: newTitle } : task
        ));
    }



    return (
        <TaskContext.Provider value={{
            tasks,
            addTask,
            deleteTask,
            toggleTask,
            updateTask
        }}>
            {children}
        </TaskContext.Provider>
    );
}

export function useTasks() {
    return useContext(TaskContext);
}