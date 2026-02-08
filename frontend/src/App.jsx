import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Briefcase, FileText, LayoutDashboard, MessageSquare, Menu, X, Bell, User, LogOut, Search, Compass } from 'lucide-react';
import JobFeed from './components/JobFeed';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import AIAssistant from './components/AIAssistant';

function NavItem({ to, icon: Icon, label, active }) {
  return (
    <Link
      to={to}
      className={`flex items-center space-x-3 px-4 py-3 rounded-2xl transition-all duration-200 group ${active
        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
        }`}
    >
      <Icon size={20} className={`${active ? 'text-white' : 'text-slate-400 group-hover:text-indigo-600'}`} />
      <span className="font-bold text-sm tracking-tight">{label}</span>
    </Link>
  );
}

function MainLayout({ user, onLogout, isChatOpen, setChatOpen }) {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden font-sans">
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200/60 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:relative lg:translate-x-0 transition-transform duration-300 ease-in-out`}
      >
        <div className="h-full flex flex-col p-6">
          <div className="flex items-center justify-between mb-10 px-2">
            <div className="flex items-center space-x-3">
              <div className="bg-slate-900 p-2.5 rounded-2xl shadow-lg">
                <Briefcase size={22} className="text-white" />
              </div>
              <span className="text-xl font-black tracking-tighter text-slate-900 italic">INNOVATOR.</span>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-slate-900">
              <X size={24} />
            </button>
          </div>

          <nav className="flex-1 space-y-2">
            <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4 ml-4">Main Menu</div>
            <NavItem to="/" icon={Compass} label="Discover Jobs" active={location.pathname === '/'} />
            <NavItem to="/dashboard" icon={LayoutDashboard} label="My Dashboard" active={location.pathname === '/dashboard'} />
          </nav>

          <div className="mt-auto pt-6 border-t border-slate-100">
            <div className="bg-slate-50 rounded-3xl p-4">
              <div className="flex items-center space-x-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
                  {user?.email?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-black text-slate-900 truncate">{user?.email}</p>
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Pro Member</p>
                </div>
              </div>
              <button
                onClick={onLogout}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-white text-slate-600 text-xs font-bold border border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-all"
              >
                <LogOut size={14} />
                <span>Logout Session</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 py-5 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center space-x-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 hover:bg-slate-100 rounded-xl">
              <Menu size={24} className="text-slate-600" />
            </button>
            <div className="hidden md:flex items-center space-x-2 bg-slate-100 px-4 py-2.5 rounded-2xl w-80 lg:w-96">
              <Search size={18} className="text-slate-400" />
              <input
                type="text"
                placeholder="Quick search anywhere..."
                className="bg-transparent border-none text-sm focus:ring-0 placeholder:text-slate-400 w-full"
              />
            </div>
          </div>

          <div className="flex items-center space-x-3 sm:space-x-4">
            <button className="p-2.5 text-slate-400 hover:text-slate-900 transition-colors relative">
              <Bell size={20} />
              <span className="absolute top-2.5 right-2.5 block h-2 w-2 rounded-full bg-indigo-500 ring-2 ring-white"></span>
            </button>

            <button
              onClick={() => setChatOpen(!isChatOpen)}
              className="bg-slate-900 text-white px-5 py-3 rounded-2xl flex items-center space-x-2 shadow-xl shadow-slate-200 hover:bg-indigo-600 transition-all transform hover:-translate-y-0.5 active:scale-95 group"
            >
              <MessageSquare size={18} className="group-hover:rotate-12 transition-transform" />
              <span className="font-bold text-xs tracking-tight">AI Assistant</span>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto bg-slate-50/50">
          <div className="p-6 lg:p-10 max-w-[1600px] mx-auto">
            <Routes>
              <Route path="/" element={<JobFeed />} />
              <Route path="/dashboard" element={<Dashboard />} />
            </Routes>
          </div>
        </div>

        <AIAssistant isOpen={isChatOpen} onClose={() => setChatOpen(false)} />
      </main>
    </div>
  );
}

function App() {
  const [isChatOpen, setChatOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('jobTrackerUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('jobTrackerUser');
    setUser(null);
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <Login onLogin={(u) => { setUser(u); setIsAuthenticated(true); }} />;
  }

  return (
    <Router>
      <MainLayout
        user={user}
        onLogout={handleLogout}
        isChatOpen={isChatOpen}
        setChatOpen={setChatOpen}
      />
    </Router>
  );
}

export default App;
