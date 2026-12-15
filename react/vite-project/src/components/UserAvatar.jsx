import { useUser } from "../context/UserContext";

function UserAvatar({ size = "medium", className = "", image, name }) {
    const user = useUser();
    const avatar = image !== undefined ? image : user.avatar;
    const displayName = name || user.userName || "Пользователь";
    const initials = displayName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "U";

    return (
        <div className={`user-avatar user-avatar-${size} ${className}`} aria-label={displayName}>
            {avatar ? <img src={avatar} alt={`Аватар ${displayName}`} /> : <span>{initials}</span>}
        </div>
    );
}

export default UserAvatar;
