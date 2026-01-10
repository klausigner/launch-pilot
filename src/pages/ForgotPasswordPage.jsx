import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const { success } = useToast();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        // TODO: Implement forgot password API call
        // For now, simulate API call
        setTimeout(() => {
            setIsSubmitting(false);
            setIsSubmitted(true);
            success('Password reset instructions have been sent to your email', 'Email Sent');
        }, 1500);
    };

    if (isSubmitted) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-primary-50 to-green-100 flex items-center justify-center px-4">
                <div className="card w-full max-w-md">
                    <div className="text-center">
                        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
                            <Mail className="h-8 w-8 text-green-600" />
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-4">Check Your Email</h1>
                        <p className="text-gray-600 mb-6">
                            We've sent password reset instructions to <strong>{email}</strong>
                        </p>
                        <p className="text-sm text-gray-500 mb-6">
                            Didn't receive the email? Check your spam folder or try again.
                        </p>
                        <div className="space-y-3">
                            <button
                                onClick={() => {
                                    setIsSubmitted(false);
                                    setEmail('');
                                }}
                                className="btn-primary w-full"
                            >
                                Resend Email
                            </button>
                            <Link
                                to="/login"
                                className="block text-center text-primary-600 hover:text-primary-700 font-medium"
                            >
                                Back to Login
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-green-100 flex items-center justify-center px-4">
            <div className="card w-full max-w-md">
                <Link
                    to="/login"
                    className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium mb-6"
                >
                    <ArrowLeft size={18} />
                    Back to Login
                </Link>

                <h1 className="text-3xl font-bold text-gray-900 mb-2">Forgot Password?</h1>
                <p className="text-gray-600 mb-6">
                    No worries! Enter your email address and we'll send you instructions to reset your password.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="input-field"
                            placeholder="you@example.com"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? 'Sending...' : 'Send Reset Instructions'}
                    </button>
                </form>

                <p className="text-center text-gray-600 mt-6">
                    Remember your password?{' '}
                    <Link to="/login" className="text-primary-600 font-medium hover:text-primary-700">
                        Sign In
                    </Link>
                </p>
            </div>
        </div>
    );
}
