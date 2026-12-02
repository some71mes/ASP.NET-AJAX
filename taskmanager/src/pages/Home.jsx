import { useState } from "react";
import TaskForm from '../components/TaskForm'
import TaskList from '../components/TaskList'

import { useTasks } from "../context/TaskContext";

function Home(
    // { tasks, addTask, deleteTask, toggleTask, updateTask }
) {
    const { tasks } = useTasks();
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');


    const filteredTasks = tasks.filter(task => {
        const matchesFilter =
            filter === 'all' ||
            (filter === 'active' && !task.completed) ||
            (filter === 'completed' && task.completed);
        const matchesSearch = task.title
            .toLowerCase().includes(search.toLowerCase());
        return matchesFilter && matchesSearch;
        // if (filter === 'active') return !task.completed;
        // if (filter === 'completed') return task.completed;
        // return true;
    });

    return (
        <main className="container">
            <h1>Мои задачи</h1>
            <TaskForm
            // addTask={addTask} 
            />
            <input
                className="search"
                type="text"
                placeholder="Поиск задач"
                value={search}
                onChange={e => setSearch(e.target.value)} />
            <div className="filters">
                <button onClick={() => setFilter('all')}>Все</button>
                <button onClick={() => setFilter('active')}>Активные</button>
                <button onClick={() => setFilter('completed')}>Выполненные</button>
            </div>
            <TaskList
                tasks={filteredTasks}
            // deleteTask={deleteTask}
            // toggleTask={toggleTask}
            // updateTask={updateTask}
            />
        </main>
    )
}

export default Home;