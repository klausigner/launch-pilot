import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import useAuthStore from '../store/authStore';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const { login, isLoading, error: storeError, clearError } = useAuthStore();
    const navigate = useNavigate();
    const location = useLocation();
    const successMessage = location.state?.message;

    // Clear errors when component mounts
    useEffect(() => {
        clearError();
    }, [clearError]);

    // Display store error if it exists
    useEffect(() => {
        if (storeError) {
            setError(storeError);
        }
    }, [storeError]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        clearError();

        // Trim email and password to remove any whitespace
        const trimmedEmail = email.trim();
        const trimmedPassword = password.trim();

        // Basic client-side validation
        if (!trimmedEmail) {
            setError('Email is required');
            return;
        }

        if (!trimmedPassword) {
            setError('Password is required');
            return;
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(trimmedEmail)) {
            setError('Please enter a valid email address');
            return;
        }

        try {
            await login(trimmedEmail, trimmedPassword);
            navigate('/dashboard');
        } catch (err) {
            // Use the error from store (it has better error handling and user-friendly messages)
            if (storeError) {
                setError(storeError);
            } else {
                // Fallback error message if store error is not available
                const errorData = err.response?.data;
                const statusCode = err.response?.status;

                // Show user-friendly messages based on error type
                if (statusCode === 401) {
                    setError('Incorrect email or password. Please try again.');
                } else if (statusCode === 404) {
                    setError('No account found with this email address.');
                } else if (errorData?.message) {
                    const message = errorData.message.toLowerCase();
                    if (message.includes('password') || message.includes('incorrect') ||
                        message.includes('invalid credentials')) {
                        setError('Incorrect email or password. Please try again.');
                    } else {
                        setError(errorData.message);
                    }
                } else {
                    setError('Login failed. Please check your email and password.');
                }
            }
            console.error('Login error:', err.response?.data || err);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-green-100 flex items-center justify-center px-4">
            <div className="card w-full max-w-md">
                <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">Welcome Back</h1>

                {successMessage && (
                    <div className="mb-4 p-4 bg-green-100 border border-green-300 text-green-800 rounded-lg">
                        {successMessage}
                    </div>
                )}

                {error && (
                    <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="input-field"
                            placeholder="you@example.com"
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                        <div className="relative">
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="input-field pr-10"
                                placeholder="••••••••"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center justify-between">
                        <Link to="/forgot-password" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                            Forgot password?
                        </Link>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <p className="text-center text-gray-600 mt-4">
                    Don't have an account?{' '}
                    <Link to="/register" className="text-primary-600 font-medium hover:text-primary-700">
                        Register
                    </Link>
                </p>
            </div>
        </div>
    );
}
