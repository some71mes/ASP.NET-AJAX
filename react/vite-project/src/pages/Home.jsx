import Post from "../components/Post";
import { usePosts } from "../context/PostsContext";

function Home() {
    const { posts } = usePosts();

    return (
        <section>
            <h1>Главная</h1>
            <p className="page-description">Последние публикации сообщества</p>
            <div className="feed">
                <h2>Лента публикаций</h2>
                {posts.length > 0 ? (
                    posts.map((post) => (
                        <Post
                            key={post.id}
                            id={post.id}
                            author={post.author}
                            title={post.title}
                            text={post.text}
                            image={post.image}
                            createdAt={post.createdAt}
                            comments={post.comments} />
                    ))
                )
                    : (
                        <p className="empty-message">Пока нет публикаций</p>
                    )
                }
            </div>
        </section>
    )
}

export default Home;
