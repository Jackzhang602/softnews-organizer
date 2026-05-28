import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import TrendPage from './pages/TrendPage'
import TimelinePage from './pages/TimelinePage'

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/trends" element={<TrendPage />} />
        <Route path="/timeline" element={<TimelinePage />} />
      </Routes>
    </div>
  )
}
