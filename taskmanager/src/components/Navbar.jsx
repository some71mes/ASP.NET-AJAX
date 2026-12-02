import { Link } from 'react-router-dom';

function Navbar() {
    return (
        <nav className='navbar'>
            <h2>taskmanager</h2>
            <div>
                <Link to="/">Главная</Link>
                <Link to="/stats">Статистика</Link>
                <Link to="/favorites">Избранное</Link>
            </div>
        </nav>
    );
}

export default Navbar;