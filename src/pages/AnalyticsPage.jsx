import React, { useState } from 'react';
import { useDashboardAnalytics, useLaunches } from '../hooks/useQueries';

export default function AnalyticsPage() {
    const [selectedLaunch, setSelectedLaunch] = useState(null);
    const [days, setDays] = useState(30);

    // Fetch all launches for selection
    const { data: launchesData = [] } = useLaunches();
    const launches = Array.isArray(launchesData) ? launchesData : [];

    // Fetch dashboard analytics
    const { data: analytics, isLoading, error } = useDashboardAnalytics(days);

    // Calculate metrics from analytics data
    const totals = analytics?.totals || { views: 0, signups: 0, tasksCompleted: 0, draftsGenerated: 0 };
    const conversionRate = totals.views > 0 ? ((totals.signups / totals.views) * 100).toFixed(1) : 0;

    const metrics = [
        { label: 'Total Page Views', value: totals.views.toLocaleString(), change: '', trend: 'up', icon: '👁️' },
        { label: 'Email Signups', value: totals.signups.toLocaleString(), change: '', trend: 'up', icon: '📧' },
        { label: 'Conversion Rate', value: `${conversionRate}%`, change: '', trend: 'up', icon: '📈' },
        { label: 'Tasks Completed', value: totals.tasksCompleted.toLocaleString(), change: '', trend: 'up', icon: '✅' },
    ];

    // Process daily metrics for chart
    const dailyMetrics = analytics?.dailyMetrics || [];
    const trafficData = dailyMetrics.slice(-7).map((day, idx) => {
        const date = new Date(day.date);
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        return {
            day: dayNames[date.getDay()],
            views: day.views || 0,
            signups: day.signups || 0,
            conversions: Math.round((day.views || 0) * (day.conversionRate || 0) / 100),
        };
    });

    // Get max views for percentage calculation
    const maxViews = Math.max(...trafficData.map(d => d.views), 1);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-green-100 py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center py-12">
                        <p className="text-gray-600">Loading analytics...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-green-100 py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                        <p className="text-red-700">Failed to load analytics: {error.message}</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-green-100 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
                            <p className="text-gray-600 mt-2">Track your launch performance and user engagement</p>
                        </div>
                        <select
                            value={days}
                            onChange={(e) => setDays(Number(e.target.value))}
                            className="input-field"
                        >
                            <option value={7}>Last 7 days</option>
                            <option value={30}>Last 30 days</option>
                            <option value={90}>Last 90 days</option>
                        </select>
                    </div>
                </div>

                {/* Key Metrics */}
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {metrics.map((metric, idx) => (
                        <div key={idx} className="card">
                            <div className="flex justify-between items-start mb-3">
                                <span className="text-3xl">{metric.icon}</span>
                                <span className={`text-sm font-semibold ${metric.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                                    {metric.change}
                                </span>
                            </div>
                            <p className="text-gray-600 text-sm font-medium">{metric.label}</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">{metric.value}</p>
                        </div>
                    ))}
                </div>

                {/* Charts Section */}
                <div className="grid lg:grid-cols-2 gap-6 mb-8">
                    {/* Traffic Over Time Chart */}
                    <div className="card">
                        <h3 className="text-lg font-bold text-gray-900 mb-6">Traffic Over Time (Last 7 Days)</h3>
                        <div className="space-y-4">
                            {trafficData.map((item, idx) => (
                                <div key={idx}>
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-sm font-medium text-gray-700">{item.day}</span>
                                        <span className="text-sm font-bold text-gray-900">{item.views} views</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div
                                            className="bg-primary-600 h-2 rounded-full"
                                            style={{ width: `${(item.views / maxViews) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Launch Breakdown */}
                    <div className="card">
                        <h3 className="text-lg font-bold text-gray-900 mb-6">Performance by Launch</h3>
                        {analytics?.launches && analytics.launches.length > 0 ? (
                            <div className="space-y-4">
                                {analytics.launches.slice(0, 5).map((launch, idx) => {
                                    const launchViews = launch.views || 0;
                                    const totalViews = totals.views || 1;
                                    const percentage = Math.round((launchViews / totalViews) * 100);
                                    const colors = ['bg-green-500', 'bg-purple-500', 'bg-emerald-500', 'bg-orange-500', 'bg-pink-500'];
                                    return (
                                        <div key={idx}>
                                            <div className="flex justify-between items-center mb-2">
                                                <span className="text-sm font-medium text-gray-700">{launch.title || `Launch ${idx + 1}`}</span>
                                                <span className="text-sm font-bold text-gray-900">{percentage}%</span>
                                            </div>
                                            <div className="w-full bg-gray-200 rounded-full h-3">
                                                <div
                                                    className={`${colors[idx % colors.length]} h-3 rounded-full`}
                                                    style={{ width: `${percentage}%` }}
                                                ></div>
                                            </div>
                                            <p className="text-xs text-gray-600 mt-1">{launchViews.toLocaleString()} views • {launch.signups || 0} signups</p>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="text-gray-600 text-sm">No launch data available</p>
                        )}
                    </div>
                </div>

                {/* Launch Performance Table */}
                <div className="card mb-8">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Launch Performance</h3>
                    {analytics?.launches && analytics.launches.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-gray-200">
                                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Launch</th>
                                        <th className="text-right py-3 px-4 font-semibold text-gray-700">Page Views</th>
                                        <th className="text-right py-3 px-4 font-semibold text-gray-700">Signups</th>
                                        <th className="text-right py-3 px-4 font-semibold text-gray-700">Tasks Completed</th>
                                        <th className="text-right py-3 px-4 font-semibold text-gray-700">Conversion Rate</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {analytics.launches.map((launch, idx) => {
                                        const launchViews = launch.views || 0;
                                        const launchSignups = launch.signups || 0;
                                        const launchConversion = launchViews > 0 ? ((launchSignups / launchViews) * 100).toFixed(1) : 0;
                                        return (
                                            <tr key={idx} className="border-b border-gray-100 hover:bg-green-100">
                                                <td className="py-3 px-4 font-medium text-gray-900">{launch.title || `Launch ${idx + 1}`}</td>
                                                <td className="text-right py-3 px-4 text-gray-700">{launchViews.toLocaleString()}</td>
                                                <td className="text-right py-3 px-4 text-gray-700">{launchSignups.toLocaleString()}</td>
                                                <td className="text-right py-3 px-4 text-gray-700">{(launch.tasksCompleted || 0).toLocaleString()}</td>
                                                <td className="text-right py-3 px-4 text-gray-700">{launchConversion}%</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="text-gray-600 text-sm text-center py-8">No launch data available. Create a launch to see analytics.</p>
                    )}
                </div>

                {/* Key Insights */}
                <div className="grid lg:grid-cols-2 gap-6">
                    <div className="card">
                        <h3 className="text-lg font-bold text-gray-900 mb-6">Activity Summary</h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-4 bg-green-100 rounded-lg">
                                <span className="text-sm font-medium text-gray-700">Total Views</span>
                                <span className="text-lg font-bold text-gray-900">{totals.views.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center p-4 bg-green-100 rounded-lg">
                                <span className="text-sm font-medium text-gray-700">Total Signups</span>
                                <span className="text-lg font-bold text-gray-900">{totals.signups.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center p-4 bg-green-100 rounded-lg">
                                <span className="text-sm font-medium text-gray-700">Tasks Completed</span>
                                <span className="text-lg font-bold text-gray-900">{totals.tasksCompleted.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center p-4 bg-green-100 rounded-lg">
                                <span className="text-sm font-medium text-gray-700">Drafts Generated</span>
                                <span className="text-lg font-bold text-gray-900">{totals.draftsGenerated.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <h3 className="text-lg font-bold text-gray-900 mb-6">Key Insights</h3>
                        <div className="space-y-4">
                            {totals.views > 0 ? (
                                <>
                                    <div className="p-4 bg-green-100 rounded-lg border border-green-300">
                                        <p className="text-sm font-semibold text-green-900">📈 Total Performance</p>
                                        <p className="text-sm text-green-800 mt-1">{totals.views.toLocaleString()} total page views across all launches</p>
                                    </div>
                                    <div className="p-4 bg-green-100 rounded-lg border border-green-300">
                                        <p className="text-sm font-semibold text-green-900">📧 Email Growth</p>
                                        <p className="text-sm text-green-800 mt-1">{totals.signups.toLocaleString()} email signups collected</p>
                                    </div>
                                    <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                                        <p className="text-sm font-semibold text-purple-900">✅ Task Progress</p>
                                        <p className="text-sm text-purple-800 mt-1">{totals.tasksCompleted.toLocaleString()} tasks completed</p>
                                    </div>
                                    <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                                        <p className="text-sm font-semibold text-orange-900">💰 Conversion Rate</p>
                                        <p className="text-sm text-orange-800 mt-1">{conversionRate}% conversion rate from views to signups</p>
                                    </div>
                                </>
                            ) : (
                                <div className="p-4 bg-green-100 rounded-lg border border-gray-200">
                                    <p className="text-sm text-gray-600">No analytics data available yet. Start tracking events to see insights.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
