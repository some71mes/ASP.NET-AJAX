import { createContext, useContext, useEffect, useState } from "react";

const PostsContext = createContext();

export function PostsProvider({ children }) {
    const [posts, setPosts] = useState(() => {
        try {
            const savedPosts = localStorage.getItem("posts");
            if (savedPosts) {
                return JSON.parse(savedPosts).map((post) => ({
                    ...post,
                    authorId: post.authorId || "local-user",
                    createdAt: post.createdAt || Date.now(),
                    comments: Array.isArray(post.comments) ? post.comments.map((comment) => ({
                        ...comment,
                        authorId: comment.authorId || "local-user"
                    })) : []
                }));
            }
        } catch (error) {
            console.error("Не удалось загрузить публикации:", error);
        }
        return [{
            id: 1,
            authorId: "local-user",
            author: "Andrey Matosian",
            title: "Добро пожаловать!",
            text: "Это моя первая публикация в SocialSpace.",
            createdAt: Date.now(),
            comments: []
        }];
    });

    useEffect(() => {
        try {
            localStorage.setItem("posts", JSON.stringify(posts));
        } catch (error) {
            console.error("Не удалось сохранить публикации. Возможно, превышен лимит localStorage:", error);
        }
    }, [posts]);

    return <PostsContext.Provider value={{ posts, setPosts }}>{children}</PostsContext.Provider>;
}

export function usePosts() {
    return useContext(PostsContext);
}
