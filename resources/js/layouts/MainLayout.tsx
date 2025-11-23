import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { LogOut, Users, BookOpen, DollarSign, BarChart3, Settings, Menu, X } from 'lucide-react';

interface MainLayoutProps {
    children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(true);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const menuItems = [
        { icon: BarChart3, label: 'Dashboard', href: '/dashboard', roles: ['teacher', 'admin', 'guardian', 'student'] },
        { icon: BookOpen, label: 'Academics', href: '/academics', roles: ['teacher', 'student', 'guardian'] },
        { icon: Users, label: 'Assessments', href: '/assessments', roles: ['teacher', 'admin'] },
        { icon: BookOpen, label: 'Quizzes', href: '/quizzes', roles: ['teacher', 'student'] },
        { icon: DollarSign, label: 'Finance', href: '/finance', roles: ['guardian', 'admin'] },
        { icon: Settings, label: 'Admin', href: '/admin', roles: ['admin'] },
    ];

    const visibleMenuItems = menuItems.filter((item) => item.roles.includes(user?.role || ''));

    return (
        <div className="flex h-screen bg-gray-100 dark:bg-dark-background">
            {/* Sidebar */}
            <div
                className={`${
                    sidebarOpen ? 'w-64' : 'w-20'
                } bg-gray-900 text-white transition-all duration-300 flex flex-col`}
            >
                <div className="p-4 flex items-center justify-between">
                    {sidebarOpen && <h2 className="text-xl font-bold">Savannah</h2>}
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="p-2 hover:bg-gray-800 rounded-lg"
                    >
                        {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>

                <nav className="flex-1 px-4 py-8 space-y-2">
                    {visibleMenuItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.href}
                                to={item.href}
                                className="flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-gray-800 transition"
                            >
                                <Icon className="w-5 h-5" />
                                {sidebarOpen && <span>{item.label}</span>}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-gray-800">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 bg-red-600 hover:bg-red-700 rounded-lg transition"
                    >
                        <LogOut className="w-5 h-5" />
                        {sidebarOpen && <span>Logout</span>}
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Header */}
                <header className="bg-white dark:bg-gray-800 shadow-sm p-6 flex justify-between items-center">
                    <div>
                        {/* Placeholder for page titles */}
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-gray-600 dark:text-gray-300">{user?.name}</span>
                        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-bold">
                            {user?.name.charAt(0).toUpperCase()}
                        </div>
                    </div>
                </header>

                {/* Content */}
                <main className="flex-1 overflow-auto p-6">
                    {children}
                </main>
            </div>
        </div>
    );
};
