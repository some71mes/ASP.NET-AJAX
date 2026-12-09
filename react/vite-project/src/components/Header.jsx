import { NavLink } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { useUser } from "../context/UserContext";

function Header() {
    const { theme, toggleTheme } = useTheme();
    const { userName, avatar } = useUser();

    const navigation = [
        { path: "/", label: "Главная", icon: "⌂" },
        { path: "/profile", label: "Мой профиль", icon: "◉" },
        { path: "/weather", label: "Погода", icon: "☼" },
        { path: "/currency", label: "Курсы валют", icon: "₽" },
    ];

    const additionalNavigation = [
        { path: "/settings", label: "Настройки", icon: "⚙" },
        { path: "/about", label: "О проекте", icon: "ⓘ" },
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-top">
                <NavLink to="/" className="brand">
                    <span className="brand-mark">A</span>
                    <span className="brand-name">SOCIAL<span>SPACE</span></span>
                </NavLink>

                <div className="sidebar-section">
                    <p className="sidebar-label">МЕНЮ</p>
                    <nav className="navigation">
                        {navigation.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.path === "/"}
                                className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
                            >
                                <span className="nav-icon">{item.icon}</span>
                                <span>{item.label}</span>
                            </NavLink>
                        ))}
                    </nav>
                </div>

                <div className="sidebar-section sidebar-section-bottom">
                    <p className="sidebar-label">ДРУГОЕ</p>
                    <nav className="navigation">
                        {additionalNavigation.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
                            >
                                <span className="nav-icon">{item.icon}</span>
                                <span>{item.label}</span>
                            </NavLink>
                        ))}
                    </nav>
                </div>
            </div>

            <div className="sidebar-bottom">
                <div className="sidebar-user">
                    {avatar ? (
                        <img src={avatar} alt="avatar" className="sidebar-avatar" />
                    ) : (
                        <div className="sidebar-avatar">{userName.charAt(0).toUpperCase() || "A"}</div>
                    )}
                    <div className="sidebar-user-info">
                        <strong>{userName}</strong>
                        <span>Личный профиль</span>
                    </div>
                </div>
                <button className="theme-toggle" onClick={toggleTheme}>
                    <span className="theme-toggle-icon">{theme === "light" ? "◐" : "◑"}</span>
                    <span>{theme === "light" ? "Тёмная тема" : "Светлая тема"}</span>
                    <span className="theme-shortcut">{theme === "light" ? "Dark" : "Light"}</span>
                </button>
            </div>
        </aside>
    );
}

export default Header;
