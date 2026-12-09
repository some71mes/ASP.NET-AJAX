import { useState } from "react";
import { usePosts } from "../context/PostsContext";
import { useUser } from "../context/UserContext";
import Actions from "./Actions";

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
        day: "numeric",
        month: "short",
        year: postDate.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
        hour: "2-digit",
        minute: "2-digit"
    });
}

function Post({ author, title, text, onDelete, id, createdAt, comments = [] }) {
    const { posts, setPosts } = usePosts();
    const { userName } = useUser();
    const [commentText, setCommentText] = useState("");

    function addComment(event) {
        event.preventDefault();
        if (!commentText.trim()) return;

        const newComment = {
            id: Date.now(),
            author: userName || "Andrey Matosian",
            text: commentText.trim(),
            createdAt: Date.now()
        };

        setPosts(posts.map((post) => (
            post.id === id
                ? { ...post, comments: [...(post.comments || []), newComment] }
                : post
        )));
        setCommentText("");
    }

    return (
        <div>
            <article className="post">
                <div className="post-heading">
                    <div className="post-title-wrap">
                        <h2>{title}</h2>
                    </div>
                    {onDelete && (
                        <button
                            className="delete-button"
                            type="button"
                            onClick={() => onDelete(id)}>
                            Удалить
                        </button>
                    )}
                </div>
                <p className="post-text">{text}</p>
                <div className="post-meta">
                    <p className="post-author">Автор: {author}</p>
                    <span className="post-time" title={createdAt ? new Date(createdAt).toLocaleString("ru-RU") : ""}>
                        <span className="post-time-icon">◷</span>
                        {getTimeLabel(createdAt)}
                    </span>
                </div>

                <Actions />

                <section className="comments-panel">
                    <div className="comments-heading">
                        <h3>Комментарии</h3>
                        <span className="comments-count">{comments.length}</span>
                    </div>

                    {comments.length > 0 ? (
                        <div className="comments-list">
                            {comments.map((comment) => (
                                <div className="comment-item" key={comment.id}>
                                    <div className="comment-avatar">
                                        {(comment.author || "A").charAt(0).toUpperCase()}
                                    </div>
                                    <div className="comment-content">
                                        <div className="comment-meta">
                                            <strong>{comment.author || "Andrey Matosian"}</strong>
                                            <span>{getTimeLabel(comment.createdAt)}</span>
                                        </div>
                                        <p>{comment.text}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="comments-empty">Пока нет комментариев. Будьте первым!</p>
                    )}

                    <form className="comment-form" onSubmit={addComment}>
                        <input
                            type="text"
                            value={commentText}
                            onChange={(event) => setCommentText(event.target.value)}
                            placeholder="Напишите комментарий..."
                            aria-label="Текст комментария"
                            maxLength={500}
                        />
                        <button
                            className="comment-submit"
                            type="submit"
                            disabled={!commentText.trim()}>
                            Отправить
                        </button>
                    </form>
                </section>
            </article>
        </div>
    )
}

export default Post;
