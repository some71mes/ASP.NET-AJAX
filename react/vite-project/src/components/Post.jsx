import { useState } from "react";
import { usePosts } from "../context/PostsContext";
import { useUser } from "../context/UserContext";
import Actions from "./Actions";
import UserAvatar from "./UserAvatar";

function getTimeLabel(date) {
    if (!date) return "Время неизвестно";
    const postDate = new Date(date);
    if (Number.isNaN(postDate.getTime())) return "Время неизвестно";
    const difference = Date.now() - postDate.getTime();
    const minutes = Math.floor(difference / 60000);
    const hours = Math.floor(difference / 3600000);
    const days = Math.floor(difference / 86400000);
    if (minutes < 1 && difference >= 0) return "Только что";
    if (minutes < 60 && minutes >= 1) return `${minutes} мин. назад`;
    if (hours < 24 && hours >= 1) return `${hours} ч. назад`;
    if (days < 7 && days >= 1) return `${days} дн. назад`;
    return postDate.toLocaleString("ru-RU", {
        day: "numeric", month: "short",
        year: postDate.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
        hour: "2-digit", minute: "2-digit"
    });
}

function Post({ author, title, text, image, onDelete, id, createdAt, comments = [] }) {
    const { posts, setPosts } = usePosts();
    const { userName } = useUser();
    const [commentText, setCommentText] = useState("");
    const displayAuthor = posts.find((post) => post.id === id)?.authorId === "local-user" ? userName : author;

    function addComment(event) {
        event.preventDefault();
        if (!commentText.trim()) return;
        const newComment = {
            id: Date.now(), authorId: "local-user", author: userName || "Пользователь",
            text: commentText.trim(), createdAt: Date.now()
        };
        setPosts(posts.map((post) => post.id === id
            ? { ...post, comments: [...(post.comments || []), newComment] }
            : post));
        setCommentText("");
    }

    return (
        <article className="post">
            <div className="post-heading">
                <div className="post-author-block">
                    <UserAvatar size="post" name={displayAuthor} />
                    <div className="post-author-details">
                        <strong>{displayAuthor || "Пользователь"}</strong>
                        <span className="post-time" title={createdAt ? new Date(createdAt).toLocaleString("ru-RU") : ""}>
                            <span className="post-time-icon">◷</span> {getTimeLabel(createdAt)}
                        </span>
                    </div>
                </div>
                {onDelete && <button className="delete-button" type="button" onClick={() => onDelete(id)}>Удалить</button>}
            </div>
            <h2 className="post-title">{title}</h2>
            <p className="post-text">{text}</p>
            {image && (
                <a className="post-image-link" href={image} target="_blank" rel="noreferrer" aria-label="Открыть изображение">
                    <img className="post-image" src={image} alt="Изображение публикации" />
                </a>
            )}

            <Actions />

            <section className="comments-panel">
                <div className="comments-heading">
                    <h3>Комментарии</h3>
                    <span className="comments-count">{comments.length}</span>
                </div>
                {comments.length > 0 ? (
                    <div className="comments-list">
                        {comments.map((comment) => {
                            const commentAuthor = comment.authorId === "local-user" ? userName : (comment.author || "Пользователь");
                            return (
                                <div className="comment-item" key={comment.id}>
                                    <UserAvatar size="comment" name={commentAuthor} />
                                    <div className="comment-content">
                                        <div className="comment-meta">
                                            <strong>{commentAuthor}</strong>
                                            <span>{getTimeLabel(comment.createdAt)}</span>
                                        </div>
                                        <p>{comment.text}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : <p className="comments-empty">Пока нет комментариев. Будьте первым!</p>}
                <form className="comment-form" onSubmit={addComment}>
                    <UserAvatar size="comment" />
                    <input type="text" value={commentText}
                        onChange={(event) => setCommentText(event.target.value)}
                        placeholder="Напишите комментарий..." aria-label="Текст комментария" maxLength={500} />
                    <button className="comment-submit" type="submit" disabled={!commentText.trim()}>Отправить</button>
                </form>
            </section>
        </article>
    );
}

export default Post;
