import { NavLink } from 'react-router-dom'

const navLinkClass = ({ isActive }) =>
  `px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
    isActive
      ? 'bg-white/20 text-white'
      : 'text-blue-200 hover:text-white hover:bg-white/10'
  }`

export default function Navbar() {
  return (
    <nav className="bg-gradient-to-r from-primary-700 to-primary-800 text-white shadow-lg">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <NavLink to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center text-lg font-bold">
              S
            </div>
            <span className="text-lg font-bold tracking-wide hidden sm:inline">
              软通新闻智能整理器
            </span>
            <span className="text-lg font-bold sm:hidden">SoftNews</span>
          </NavLink>
          <div className="flex items-center gap-1">
            <NavLink to="/" className={navLinkClass}>
              新闻总览
            </NavLink>
            <NavLink to="/trends" className={navLinkClass}>
              趋势分析
            </NavLink>
            <NavLink to="/timeline" className={navLinkClass}>
              时间线
            </NavLink>
          </div>
        </div>
        <span className="text-blue-200/70 text-xs hidden md:inline">
          301236.SZ · isoftstone.com
        </span>
      </div>
    </nav>
  )
}
