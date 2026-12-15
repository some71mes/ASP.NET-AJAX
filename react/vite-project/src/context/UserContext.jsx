import { createContext, useContext, useEffect, useState } from "react";

const UserContext = createContext(null);
const DEFAULT_USER = {
    id: "local-user",
    userName: "Andrey Matosian",
    username: "andrey_matosian",
    bio: "Добро пожаловать на мою страницу!",
    location: "",
    website: "",
    joinedAt: Date.now()
};

function readProfile() {
    try {
        const saved = JSON.parse(localStorage.getItem("socialspace-profile") || "null");
        return { ...DEFAULT_USER, ...(saved || {}) };
    } catch {
        return DEFAULT_USER;
    }
}

export function UserProvider({ children }) {
    const [profile, setProfile] = useState(readProfile);
    const [avatar, setAvatar] = useState(() => localStorage.getItem("avatar") || "");

    useEffect(() => {
        localStorage.setItem("socialspace-profile", JSON.stringify(profile));
    }, [profile]);

    useEffect(() => {
        try {
            if (avatar) localStorage.setItem("avatar", avatar);
            else localStorage.removeItem("avatar");
        } catch (error) {
            console.error("Не удалось сохранить аватарку:", error);
        }
    }, [avatar]);

    const updateProfile = (updates) => setProfile((current) => ({ ...current, ...updates }));
    const setUserName = (userName) => updateProfile({ userName });

    return (
        <UserContext.Provider value={{
            ...profile, profile, updateProfile,
            userName: profile.userName, setUserName, avatar, setAvatar
        }}>
            {children}
        </UserContext.Provider>
    );
}

export function useUser() {
    const context = useContext(UserContext);
    if (context === null) throw new Error("useUser должен использоваться внутри UserProvider");
    return context;
}
