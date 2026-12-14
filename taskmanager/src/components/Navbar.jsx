import { NavLink } from 'react-router-dom'

function Navbar() {
  return (
    <header className="topbar">
      <NavLink to="/" className="brand" aria-label="Taskflow — главная">
        <span className="brand-mark">✓</span>
        <span>taskflow</span>
      </NavLink>
      <nav className="nav-links" aria-label="Основная навигация">
        <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Задачи</NavLink>
        <NavLink to="/favorites" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Избранное</NavLink>
        <NavLink to="/stats" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Статистика</NavLink>
      </nav>
      <div className="topbar-note"><span className="status-dot" /> Личное пространство</div>
    </header>
  )
}

export default Navbar
