import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Stats from './pages/Stats'
import Favorites from './pages/Favorites'
import { TaskProvider } from './context/TaskContext'
import { FavoriteProvider } from './context/FavoriteContext'

function App() {
  return (
    <TaskProvider>
      <FavoriteProvider>
        <div className="app-shell">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/stats" element={<Stats />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </FavoriteProvider>
    </TaskProvider>
  )
}

export default App
