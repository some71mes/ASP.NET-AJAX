import { useRef, useState } from "react";
import ProfileCard from "../components/ProfileCard";
import Post from "../components/Post";
import { usePosts } from "../context/PostsContext";
import { useUser } from "../context/UserContext";

function optimizeImage(file, maxWidth = 1400, quality = 0.82) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Не удалось прочитать изображение"));
        reader.onload = () => {
            const image = new Image();
            image.onerror = () => reject(new Error("Не удалось обработать изображение"));
            image.onload = () => {
                const scale = Math.min(1, maxWidth / image.width);
                const canvas = document.createElement("canvas");
                canvas.width = Math.round(image.width * scale);
                canvas.height = Math.round(image.height * scale);
                canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL("image/jpeg", quality));
            };
            image.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

function Profile() {
    const { posts, setPosts } = usePosts();
    const { userName } = useUser();
    const [title, setTitle] = useState("");
    const [text, setText] = useState("");
    const [image, setImage] = useState("");
    const [error, setError] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);
    const imageInputRef = useRef(null);

    async function handleImageChange(event) {
        const file = event.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            setError("Выберите файл изображения.");
            event.target.value = "";
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            setError("Размер исходного изображения не должен превышать 10 МБ.");
            event.target.value = "";
            return;
        }
        try {
            setIsProcessing(true);
            const optimized = await optimizeImage(file);
            if (optimized.length > 2_500_000) throw new Error("Изображение получилось слишком большим. Выберите фотографию меньшего размера.");
            setImage(optimized);
            setError("");
        } catch (imageError) {
            setError(imageError.message || "Не удалось загрузить изображение.");
        } finally {
            setIsProcessing(false);
        }
    }

    function addPost(event) {
        event.preventDefault();
        if (!title.trim() || !text.trim()) {
            setError("Заполните заголовок и текст публикации.");
            return;
        }
        const newPost = {
            id: Date.now(), authorId: "local-user", title: title.trim(), text: text.trim(),
            image, author: userName, createdAt: Date.now(), comments: []
        };
        setPosts((current) => [...current, newPost]);
        setTitle("");
        setText("");
        setImage("");
        setError("");
        if (imageInputRef.current) imageInputRef.current.value = "";
    }

    function deletePost(id) {
        setPosts((current) => current.filter((post) => post.id !== id));
    }

    function clearPosts() {
        if (window.confirm("Удалить все публикации? Это действие нельзя отменить.")) setPosts([]);
    }

    return (
        <section>
            <h1>Мой профиль</h1>
            <p className="page-description">Личная страница, информация о вас и ваши публикации.</p>
            <ProfileCard />
            <div className="feed">
                <h2>Мои публикации</h2>
                <form className="post-form" onSubmit={addPost}>
                    {error && <p className="form-error">{error}</p>}
                    <input type="text" placeholder="Заголовок публикации" value={title}
                        onChange={(event) => setTitle(event.target.value)} maxLength={100} />
                    <textarea placeholder="О чём хотите рассказать?" value={text}
                        onChange={(event) => setText(event.target.value)} maxLength={3000} />
                    {image && (
                        <div className="post-image-preview-wrap">
                            <img className="post-image-preview" src={image} alt="Предпросмотр публикации" />
                            <button className="secondary-button" type="button" onClick={() => {
                                setImage("");
                                if (imageInputRef.current) imageInputRef.current.value = "";
                            }}>Убрать изображение</button>
                        </div>
                    )}
                    <div className="post-form-actions">
                        <input ref={imageInputRef} className="image-file-input" type="file" accept="image/*" onChange={handleImageChange} />
                        <button className="secondary-button" type="button" onClick={() => imageInputRef.current?.click()} disabled={isProcessing}>＋ Добавить фото</button>
                        <button id="post-button" type="submit" disabled={isProcessing}>{isProcessing ? "Обработка фото..." : "Опубликовать"}</button>
                    </div>
                    <p className="form-hint">Можно прикрепить одно изображение. Максимальный размер исходного файла — 10 МБ.</p>
                </form>
                <button className="clear-posts-button" type="button" onClick={clearPosts}>Удалить все посты</button>
                {posts.length > 0 ? posts.slice().reverse().map((post) => (
                    <Post key={post.id} id={post.id} author={post.author} title={post.title}
                        text={post.text} image={post.image} createdAt={post.createdAt}
                        comments={post.comments} onDelete={post.authorId === "local-user" ? deletePost : undefined} />
                )) : <p className="empty-message">Опубликуйте первый пост</p>}
            </div>
        </section>
    );
}

export default Profile;
