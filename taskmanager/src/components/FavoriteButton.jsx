import { useFavorites } from "../context/FavoriteContext";

function FavoriteButton({ taskId }) {
    const { isFavorite, addFavorite, removeFavorite } = useFavorites();
    const favorite = isFavorite(taskId);

    const handleToggle = () => {
        if (favorite) {
            removeFavorite(taskId);
        } else {
            addFavorite(taskId);
        }
    };

    return (
        <button
            className={`favorite-button ${favorite ? 'active' : ''}`}
            onClick={handleToggle}
            title={favorite ? 'Убрать из избранного' : 'Добавить в избранное'}
        >
            {favorite ? '★' : '☆'}
        </button>
    );
}

export default FavoriteButton;