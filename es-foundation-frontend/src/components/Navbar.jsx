import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, LogOut, LayoutDashboard } from 'lucide-react';

export default function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <nav className="bg-slate-900 text-white px-6 py-4 shadow-md flex justify-between items-center">
      <Link to="/" className="flex items-center gap-2 text-xl font-bold text-indigo-400">
        <BookOpen className="w-6 h-6" />
        <span>ES Foundation</span>
      </Link>

      <div className="flex items-center gap-5 text-sm font-medium">
        <Link to="/" className="hover:text-indigo-300 transition">Courses</Link>

        {token ? (
          <>
            <Link
              to={role === 'TEACHER' ? '/teacher-dashboard' : '/student-dashboard'}
              className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 rounded-lg transition"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>{role === 'TEACHER' ? 'Teacher Panel' : 'My Learning'}</span>
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 text-slate-300 hover:text-red-400 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </>
        ) : (
          <Link
            to="/login"
            className="bg-indigo-600 hover:bg-indigo-500 px-4 py-1.5 rounded-lg transition"
          >
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}