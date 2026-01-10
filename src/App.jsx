import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import useAuthStore from './store/authStore';
import TopBanner from './components/TopBanner';
import Navbar from './components/Navbar';
import DashboardLayout from './components/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import { ToastProvider } from './contexts/ToastContext';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import DashboardPage from './pages/DashboardPage';
import LaunchesPage from './pages/LaunchesPage';
import LaunchDetailPage from './pages/LaunchDetailPage';
import LaunchNewPage from './pages/LaunchNewPage';
import PartnersPage from './pages/PartnersPage';
import AnalyticsPage from './pages/AnalyticsPage';
import DraftsPage from './pages/DraftsPage';
import LaunchPageEditor from './pages/LaunchPageEditor';
import PublicLaunchPage from './pages/PublicLaunchPage';
import PartnerDetailPage from './pages/PartnerDetailPage';
import PartnerOnboardingPage from './pages/PartnerOnboardingPage';
import AssignmentsPage from './pages/AssignmentsPage';
import ProfilePage from './pages/ProfilePage';
import AboutPage from './pages/AboutPage';
// import FAQPage from './pages/FAQPage';

// Create QueryClient instance
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 1000 * 60 * 5,
            gcTime: 1000 * 60 * 10,
            retry: 1,
        },
    },
});

function App() {
    const { isAuthenticated, fetchCurrentUser } = useAuthStore();

    // Check if user is already logged in
    useEffect(() => {
        const token = localStorage.getItem('accessToken');
        if (token && !isAuthenticated) {
            fetchCurrentUser().catch(() => {
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
            });
        }
    }, []);

    return (
        <ErrorBoundary>
            <QueryClientProvider client={queryClient}>
                <ToastProvider>
                    <Router>
                        <Routes>
                            {/* Public Routes - with Navbar */}
                            <Route
                                path="/"
                                element={
                                    <>
                                        <TopBanner />
                                        <Navbar />
                                        <HomePage />
                                    </>
                                }
                            />
                            <Route
                                path="/about"
                                element={
                                    <>
                                        <TopBanner />
                                        <Navbar />
                                        <AboutPage />
                                    </>
                                }
                            />
                            {/* <Route
                                path="/faq"
                                element={
                                    <>
                                        <TopBanner />
                                        <Navbar />
                                        <FAQPage />
                                    </>
                                }
                            /> */}
                            <Route
                                path="/launch/:slug"
                                element={<PublicLaunchPage />}
                            />
                            <Route
                                path="/login"
                                element={
                                    isAuthenticated ? (
                                        <Navigate to="/dashboard" />
                                    ) : (
                                        <>
                                            <TopBanner />
                                            <Navbar />
                                            <LoginPage />
                                        </>
                                    )
                                }
                            />
                            <Route
                                path="/register"
                                element={
                                    isAuthenticated ? (
                                        <Navigate to="/dashboard" />
                                    ) : (
                                        <>
                                            <TopBanner />
                                            <Navbar />
                                            <RegisterPage />
                                        </>
                                    )
                                }
                            />
                            <Route
                                path="/forgot-password"
                                element={
                                    isAuthenticated ? (
                                        <Navigate to="/dashboard" />
                                    ) : (
                                        <>
                                            <TopBanner />
                                            <Navbar />
                                            <ForgotPasswordPage />
                                        </>
                                    )
                                }
                            />

                            {/* Protected Routes - with Sidebar */}
                            <Route
                                path="/dashboard"
                                element={
                                    <ProtectedRoute>
                                        <DashboardLayout>
                                            <DashboardPage />
                                        </DashboardLayout>
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/launches"
                                element={
                                    <ProtectedRoute>
                                        <DashboardLayout>
                                            <LaunchesPage />
                                        </DashboardLayout>
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/launches/new"
                                element={
                                    <ProtectedRoute>
                                        <DashboardLayout>
                                            <LaunchNewPage />
                                        </DashboardLayout>
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/launches/:id"
                                element={
                                    <ProtectedRoute>
                                        <DashboardLayout>
                                            <LaunchDetailPage />
                                        </DashboardLayout>
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/partners"
                                element={
                                    <ProtectedRoute>
                                        <DashboardLayout>
                                            <PartnersPage />
                                        </DashboardLayout>
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/partners/:id"
                                element={
                                    <ProtectedRoute>
                                        <DashboardLayout>
                                            <PartnerDetailPage />
                                        </DashboardLayout>
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/partners/onboard"
                                element={
                                    <ProtectedRoute>
                                        <DashboardLayout>
                                            <PartnerOnboardingPage />
                                        </DashboardLayout>
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/assignments"
                                element={
                                    <ProtectedRoute>
                                        <DashboardLayout>
                                            <AssignmentsPage />
                                        </DashboardLayout>
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/analytics"
                                element={
                                    <ProtectedRoute>
                                        <DashboardLayout>
                                            <AnalyticsPage />
                                        </DashboardLayout>
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/profile"
                                element={
                                    <ProtectedRoute>
                                        <DashboardLayout>
                                            <ProfilePage />
                                        </DashboardLayout>
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/launches/:id/drafts"
                                element={
                                    <ProtectedRoute>
                                        <DashboardLayout>
                                            <DraftsPage />
                                        </DashboardLayout>
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/launches/:id/launch-page/:pageId?"
                                element={
                                    <ProtectedRoute>
                                        <DashboardLayout>
                                            <LaunchPageEditor />
                                        </DashboardLayout>
                                    </ProtectedRoute>
                                }
                            />
                            {/* Catch all */}
                            <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>
                    </Router>
                </ToastProvider>
            </QueryClientProvider>
        </ErrorBoundary>
    );
}

export default App;
