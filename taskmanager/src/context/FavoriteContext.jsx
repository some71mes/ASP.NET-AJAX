import { createContext, useContext, useState, useEffect } from "react";

const FavoriteContext = createContext();

export function FavoriteProvider({ children }) {
    const [favoriteIds, setFavoriteIds] = useState(() => {
        const saved = localStorage.getItem('favoriteTasks');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem('favoriteTasks', JSON.stringify(favoriteIds));
    }, [favoriteIds]);

    function addFavorite(id) {
        if (!favoriteIds.includes(id)) {
            setFavoriteIds([...favoriteIds, id]);
        }
    }

    function removeFavorite(id) {
        setFavoriteIds(favoriteIds.filter(favId => favId !== id));
    }

    function isFavorite(id) {
        return favoriteIds.includes(id);
    }

    return (
        <FavoriteContext.Provider value={{
            favoriteIds,
            addFavorite,
            removeFavorite,
            isFavorite
        }}>
            {children}
        </FavoriteContext.Provider>
    );
}

export function useFavorites() {
    return useContext(FavoriteContext);
}