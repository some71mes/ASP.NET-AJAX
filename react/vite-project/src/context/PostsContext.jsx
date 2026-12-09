import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

const PostsContext = createContext();

export function PostsProvider({ children }) {
    const [posts, setPosts] = useState(() => {
        const savedPosts = localStorage.getItem("posts");
        if (savedPosts) {
            try {
                return JSON.parse(savedPosts).map((post) => ({
                    ...post,
                    author: post.author ? "Andrey Matosian" : post.author,
                    createdAt: post.createdAt || Date.now(),
                    comments: Array.isArray(post.comments) ? post.comments : []
                }));
            } catch (error) {
                console.error("Не удалось загрузить публикации:", error);
            }
        }
        return [
            {
                id: 1,
                author: 'Andrey Matosian',
                title: 'Добро пожаловать!',
                text: "Это моя первая публикация в SocialSpace.",
                createdAt: Date.now(),
                comments: []
            },
        ];
    });

    useEffect(() => {
        console.log("Количество публикаций", posts.length);
        localStorage.setItem("posts", JSON.stringify(posts))
    }, [posts]
    );

    return (
        <PostsContext.Provider value={{posts, setPosts}}>
            {children}
        </PostsContext.Provider>
    );
}
export function usePosts() {
    return useContext(PostsContext);
}
