import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

export default function Navbar() {
    const { user, isAuthenticated, logout } = useAuthStore();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="bg-white shadow-lg">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center h-auto sm:h-16 py-3 sm:py-0">
                    {/* Logo and Public Links */}
                    <div className="flex flex-wrap items-center gap-4 sm:space-x-8 mb-3 sm:mb-0">
                        <Link to="/" className="flex items-center">
                            <div className="text-2xl font-bold text-primary-600">🚀 LaunchPilot</div>
                        </Link>
                        <Link to="/about" className="text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md font-medium">
                            About
                        </Link>
                        {/* <Link to="/faq" className="text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md font-medium">
                            FAQ
                        </Link> */}
                    </div>


                    {isAuthenticated ? (
                        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
                            <Link to="/dashboard" className="text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md font-medium">
                                Dashboard
                            </Link>
                            <Link to="/launches" className="text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md font-medium">
                                My Launches
                            </Link>
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-600">{user?.name || user?.email}</span>
                                <button onClick={handleLogout} className="btn-secondary text-sm">
                                    Logout
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
                            <Link to="/login" className="btn-secondary text-sm">
                                Login
                            </Link>
                            <Link to="/register" className="btn-primary text-sm">
                                Register
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}
