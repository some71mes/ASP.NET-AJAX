import { createContext, useContext, useEffect, useState } from "react"

const FavoriteContext = createContext(null)

function readFavorites() {
  try {
    const saved = localStorage.getItem("favoriteTasks")
    const parsed = saved ? JSON.parse(saved) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function FavoriteProvider({ children }) {
  const [favoriteIds, setFavoriteIds] = useState(readFavorites)

  useEffect(() => {
    localStorage.setItem("favoriteTasks", JSON.stringify(favoriteIds))
  }, [favoriteIds])

  function addFavorite(id) {
    setFavoriteIds(current => current.includes(id) ? current : [...current, id])
  }
  function removeFavorite(id) {
    setFavoriteIds(current => current.filter(favId => favId !== id))
  }
  function isFavorite(id) {
    return favoriteIds.includes(id)
  }

  return <FavoriteContext.Provider value={{ favoriteIds, addFavorite, removeFavorite, isFavorite }}>{children}</FavoriteContext.Provider>
}

export function useFavorites() {
  const context = useContext(FavoriteContext)
  if (!context) throw new Error("useFavorites должен использоваться внутри FavoriteProvider")
  return context
}
