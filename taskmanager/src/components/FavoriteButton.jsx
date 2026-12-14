import { useFavorites } from "../context/FavoriteContext"

function FavoriteButton({ taskId }) {
  const { isFavorite, addFavorite, removeFavorite } = useFavorites()
  const favorite = isFavorite(taskId)
  return (
    <button
      className={`icon-button favorite-button${favorite ? ' active' : ''}`}
      onClick={() => favorite ? removeFavorite(taskId) : addFavorite(taskId)}
      title={favorite ? 'Убрать из избранного' : 'Добавить в избранное'}
      aria-label={favorite ? 'Убрать из избранного' : 'Добавить в избранное'}
      aria-pressed={favorite}
    >{favorite ? '★' : '☆'}</button>
  )
}

export default FavoriteButton
