import { useTasks } from "../context/TaskContext";
import { useFavorites } from "../context/FavoriteContext";
import TaskList from "../components/TaskList";

function Favorites() {
    const { tasks } = useTasks();
    const { favoriteIds } = useFavorites();

    const favoriteTasks = tasks.filter(task => favoriteIds.includes(task.id));

    return (
        <main className="container">
            <h1>Избранные задачи</h1>
            {favoriteTasks.length === 0 ? (
                <p>У вас пока нет избранных задач</p>
            ) : (
                <TaskList tasks={favoriteTasks} />
            )}
        </main>
    );
}

export default Favorites;