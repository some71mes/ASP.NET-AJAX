import { useState } from "react";

function Actions() {
    const [likes, setLikes] = useState(0);
    const [reposts, setReposts] = useState(0);
    const [liked, setLiked] = useState(false);

    function toggleLike() {
        setLiked(!liked);
        setLikes(liked ? likes - 1 : likes + 1);
    }

    return (
        <div className="actions">
            <button
                className={`action-button ${liked ? "action-button-active" : ""}`}
                type="button"
                onClick={toggleLike}
                aria-label="Поставить отметку нравится">
                <span aria-hidden="true">{liked ? "♥" : "♡"}</span>
                <span>{likes}</span>
                <span className="action-label">Нравится</span>
            </button>
            <button
                className="action-button"
                type="button"
                onClick={() => setReposts(reposts + 1)}>
                <span aria-hidden="true">↗</span>
                <span>{reposts}</span>
                <span className="action-label">Поделиться</span>
            </button>
        </div>
    )
}

export default Actions;
