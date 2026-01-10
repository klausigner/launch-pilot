import React from 'react';
import { Link } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import { useLaunches, useCheckPartnerStatus } from '../hooks/useQueries';

export default function DashboardPage() {
    const { user } = useAuthStore();

    // Fetch launches from API using TanStack Query
    const { data: launchesData, isLoading, error } = useLaunches();
    const { data: partnerStatus, isLoading: isLoadingPartner } = useCheckPartnerStatus();

    // Handle paginated response
    const launches = launchesData?.launches || (Array.isArray(launchesData) ? launchesData : []);

    const stats = [
        { label: 'Total Launches', value: launches.length, color: 'bg-green-100 text-green-800' },
        { label: 'Active', value: launches.filter((l) => l.status === 'active').length, color: 'bg-green-100 text-green-800' },
        { label: 'Planning', value: launches.filter((l) => l.status === 'planning').length, color: 'bg-yellow-100 text-yellow-800' },
        { label: 'Completed', value: launches.filter((l) => l.status === 'completed').length, color: 'bg-purple-100 text-purple-800' },
    ];

    return (
        <div className="min-h-screen bg-green-100 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Welcome, {user?.name || 'Founder'}! 🚀</h1>
                    <p className="text-gray-600 mt-2">Manage your product launches and track progress</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {stats.map((stat) => (
                        <div key={stat.label} className="card">
                            <div className={`inline-block ${stat.color} rounded-lg p-3 mb-4`}>
                                <span className="text-2xl font-bold">{stat.value}</span>
                            </div>
                            <p className="text-gray-600">{stat.label}</p>
                        </div>
                    ))}
                </div>

                {/* Become a Partner Card */}
                {!isLoadingPartner && !partnerStatus?.isPartner && (
                    <div className="mb-8 card bg-gradient-to-br from-primary-50 to-green-100 border-2 border-primary-200">
                        <div className="flex items-center justify-between">
                            <div className="flex-1">
                                <h2 className="text-2xl font-bold text-gray-900 mb-2">Become a Partner</h2>
                                <p className="text-gray-700 mb-4">
                                    Join our network of verified experts and help founders launch their products. Get discovered by startups looking for your expertise.
                                </p>
                                <Link to="/partners/onboard" className="btn-primary inline-block">
                                    Get Started →
                                </Link>
                            </div>
                            <div className="text-6xl ml-4">🤝</div>
                        </div>
                    </div>
                )}

                {/* Partner Status Card */}
                {!isLoadingPartner && partnerStatus?.isPartner && (
                    <div className="mb-8 card bg-green-100 border-2 border-green-300">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                                    ✓ You're a Partner
                                </h2>
                                <p className="text-gray-700">
                                    Your partner profile is active. View your profile or find new opportunities.
                                </p>
                            </div>
                            <Link to="/partners" className="btn-primary">
                                View Profile
                            </Link>
                        </div>
                    </div>
                )}

                {/* Quick Actions */}
                <div className="mb-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Link to="/launches/new" className="card hover:shadow-lg transition-shadow text-center">
                            <div className="text-4xl mb-2">📋</div>
                            <h3 className="font-bold text-gray-900">New Launch</h3>
                            <p className="text-sm text-gray-600">Create a new product launch</p>
                        </Link>
                        <Link to="/partners" className="card hover:shadow-lg transition-shadow text-center">
                            <div className="text-4xl mb-2">🤝</div>
                            <h3 className="font-bold text-gray-900">Find Partners</h3>
                            <p className="text-sm text-gray-600">Collaborate with experts</p>
                        </Link>
                        <Link to="/analytics" className="card hover:shadow-lg transition-shadow text-center">
                            <div className="text-4xl mb-2">📊</div>
                            <h3 className="font-bold text-gray-900">View Analytics</h3>
                            <p className="text-sm text-gray-600">Track your progress</p>
                        </Link>
                    </div>
                </div>

                {/* Loading State */}
                {isLoading && (
                    <div className="text-center py-8">
                        <p className="text-gray-600">Loading launches...</p>
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
                        <p className="text-red-700">Failed to load launches: {error.message}</p>
                    </div>
                )}

                {/* Recent Launches */}
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold text-gray-900">Recent Launches</h2>
                        <Link to="/launches" className="text-primary-600 hover:text-primary-700 font-medium">
                            View All →
                        </Link>
                    </div>

                    {!isLoading && launches.length > 0 ? (
                        <div className="space-y-4">
                            {launches.slice(0, 5).map((launch) => (
                                <Link key={launch._id} to={`/launches/${launch._id}`}>
                                    <div className="card hover:shadow-lg transition-shadow">
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="flex-1">
                                                <h3 className="font-bold text-gray-900">{launch.title}</h3>
                                                <p className="text-gray-600 text-sm mt-1">{launch.description}</p>
                                            </div>
                                            <span className={`badge whitespace-nowrap ml-4 ${launch.status === 'active' ? 'bg-green-100 text-green-800' :
                                                launch.status === 'planning' ? 'bg-yellow-100 text-yellow-800' :
                                                    'bg-purple-100 text-purple-800'
                                                }`}>
                                                {launch.status}
                                            </span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                                            <div
                                                className="bg-primary-600 h-2 rounded-full"
                                                style={{ width: `${launch.progress}%` }}
                                            ></div>
                                        </div>
                                        <div className="flex justify-between text-xs text-gray-600">
                                            <span>{launch.progress}% complete</span>
                                            <span>Target: {launch.targetDate ? new Date(launch.targetDate).toLocaleDateString() : 'N/A'}</span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="card text-center py-8">
                            <p className="text-gray-600 mb-4">No launches yet. Start your first launch!</p>
                            <Link to="/launches/new" className="btn-primary">
                                Create Launch
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
