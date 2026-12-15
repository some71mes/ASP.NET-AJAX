import { usePosts } from "../context/PostsContext";
import { useUser } from "../context/UserContext";
import UserAvatar from "./UserAvatar";

function ProfileCard() {
    const { posts } = usePosts();
    const { userName, username, bio, location, website, joinedAt } = useUser();
    const commentCount = posts.reduce((total, post) => total + (post.comments?.filter((comment) => comment.authorId === "local-user").length || 0), 0);

    return (
        <section className="profile-card">
            <div className="profile">
                <UserAvatar size="profile" />
                <div className="profile-info">
                    <h2>{userName}</h2>
                    <p>@{username || "user"}</p>
                </div>
            </div>
            <p className="profile-description">{bio || "Пользователь пока не добавил описание."}</p>
            {(location || website) && (
                <div className="profile-extra">
                    {location && <span>⌖ {location}</span>}
                    {website && <a href={website.startsWith("http") ? website : `https://${website}`} target="_blank" rel="noreferrer">↗ {website}</a>}
                </div>
            )}
            <div className="profile-stats">
                <div><strong>{posts.filter((post) => post.authorId === "local-user").length}</strong><span>Публикации</span></div>
                <div><strong>{commentCount}</strong><span>Комментарии</span></div>
                <div><strong>{new Date(joinedAt).toLocaleDateString("ru-RU", { month: "long", year: "numeric" })}</strong><span>На SocialSpace с</span></div>
            </div>
        </section>
    );
}

export default ProfileCard;
