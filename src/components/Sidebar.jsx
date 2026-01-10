import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import { useCheckPartnerStatus } from '../hooks/useQueries';
import {
    LayoutDashboard,
    Rocket,
    Users,
    BarChart3,
    Briefcase,
    User,
    LogOut,
    Menu,
    X,
    CheckCircle
} from 'lucide-react';

export default function Sidebar() {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();
    const location = useLocation();
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const { data: partnerStatus } = useCheckPartnerStatus();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => {
        if (path === '/dashboard') {
            return location.pathname === '/dashboard';
        }
        return location.pathname.startsWith(path);
    };

    const menuItems = [
        { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { path: '/launches', icon: Rocket, label: 'Launches' },
        { path: '/partners', icon: Users, label: 'Partners' },
        { path: '/assignments', icon: Briefcase, label: 'Assignments' },
        { path: '/analytics', icon: BarChart3, label: 'Analytics' },
    ];

    return (
        <>
            {/* Mobile Menu Button */}
            <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white shadow-md">
                <div className="flex items-center justify-between p-4">
                    <Link to="/dashboard" className="text-xl font-bold text-primary-600">
                        🚀 LaunchPilot
                    </Link>
                    <button
                        onClick={() => setIsMobileOpen(!isMobileOpen)}
                        className="p-2 text-gray-600 hover:text-gray-900"
                    >
                        {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {/* Sidebar */}
            <aside
                className={`
                    fixed top-0 left-0 h-full bg-white shadow-lg z-40
                    transform transition-transform duration-300 ease-in-out
                    ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
                    lg:translate-x-0
                    w-64
                `}
            >
                <div className="flex flex-col h-full">
                    {/* Logo */}
                    <div className="p-6 border-b border-gray-200">
                        <Link to="/dashboard" className="flex items-center gap-2">
                            <div className="text-2xl font-bold text-primary-600">🚀 LaunchPilot</div>
                        </Link>
                    </div>

                    {/* Navigation Menu */}
                    <nav className="flex-1 overflow-y-auto p-4">
                        <ul className="space-y-2">
                            {menuItems.map((item) => {
                                const Icon = item.icon;
                                const active = isActive(item.path);
                                return (
                                    <li key={item.path}>
                                        <Link
                                            to={item.path}
                                            onClick={() => setIsMobileOpen(false)}
                                            className={`
                                                flex items-center gap-3 px-4 py-3 rounded-lg
                                                transition-colors duration-200
                                                ${active
                                                    ? 'bg-primary-50 text-primary-600 font-medium'
                                                    : 'text-gray-700 hover:bg-gray-50 hover:text-primary-600'
                                                }
                                            `}
                                        >
                                            <Icon size={20} />
                                            <span>{item.label}</span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>

                    {/* User Section */}
                    <div className="p-4 border-t border-gray-200">
                        <Link
                            to="/profile"
                            onClick={() => setIsMobileOpen(false)}
                            className={`
                                flex items-center gap-3 px-4 py-3 rounded-lg mb-2
                                transition-colors duration-200
                                ${isActive('/profile')
                                    ? 'bg-primary-50 text-primary-600 font-medium'
                                    : 'text-gray-700 hover:bg-gray-50 hover:text-primary-600'
                                }
                            `}
                        >
                            <User size={20} />
                            <span className="flex-1 truncate">{user?.name || 'Profile'}</span>
                        </Link>
                        {partnerStatus?.isPartner ? (
                            <Link
                                to="/partners"
                                onClick={() => setIsMobileOpen(false)}
                                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 text-gray-700 hover:bg-green-100 hover:text-green-600 transition-colors duration-200"
                            >
                                <CheckCircle size={20} />
                                <span>Partner Profile</span>
                            </Link>
                        ) : (
                            <Link
                                to="/partners/onboard"
                                onClick={() => setIsMobileOpen(false)}
                                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-colors duration-200"
                            >
                                <Users size={20} />
                                <span>Become Partner</span>
                            </Link>
                        )}
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors duration-200"
                        >
                            <LogOut size={20} />
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Mobile Overlay */}
            {isMobileOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
                    onClick={() => setIsMobileOpen(false)}
                />
            )}
        </>
    );
}

