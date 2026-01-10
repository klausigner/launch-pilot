import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLaunches } from '../hooks/useQueries';
import { useDebounce } from '../hooks/useDebounce';
import Pagination from '../components/Pagination';
import { SkeletonCard } from '../components/Skeleton';

export default function LaunchesPage() {
    const [searchParams, setSearchParams] = useSearchParams();

    // Initialize state from URL params
    const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
    const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
    const [sortBy, setSortBy] = useState(searchParams.get('sort') || '-createdAt');
    const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
    const [limit, setLimit] = useState(Number(searchParams.get('limit')) || 10);

    const debouncedSearch = useDebounce(searchTerm, 300);

    // Update URL params when filters change
    useEffect(() => {
        const params = new URLSearchParams();
        if (statusFilter) params.set('status', statusFilter);
        if (searchTerm) params.set('search', searchTerm);
        if (sortBy !== '-createdAt') params.set('sort', sortBy);
        if (page > 1) params.set('page', page.toString());
        if (limit !== 10) params.set('limit', limit.toString());
        setSearchParams(params, { replace: true });
    }, [statusFilter, searchTerm, sortBy, page, limit, setSearchParams]);

    // Fetch launches from API using TanStack Query
    const { data: launchesData, isLoading, error } = useLaunches({
        status: statusFilter || undefined,
        search: debouncedSearch || undefined,
        sort: sortBy,
        page,
        limit,
    });

    // Handle paginated response
    const launches = launchesData?.launches || (Array.isArray(launchesData) ? launchesData : []);
    const pagination = launchesData?.pagination;
    const totalLaunches = pagination?.total || launches.length;

    const statuses = ['draft', 'planning', 'active', 'completed', 'cancelled'];

    return (
        <div className="min-h-screen bg-green-100 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">My Launches</h1>
                        <p className="text-gray-600 mt-2">
                            Manage all your product launches ({totalLaunches} total)
                        </p>
                    </div>
                    <Link to="/launches/new" className="btn-primary">
                        + New Launch
                    </Link>
                </div>

                {/* Search and Sort */}
                <div className="mb-6 grid md:grid-cols-2 gap-4">
                    <div>
                        <input
                            type="text"
                            placeholder="Search launches..."
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setPage(1); // Reset to first page on search
                            }}
                            className="input-field w-full"
                        />
                    </div>
                    <div>
                        <select
                            value={sortBy}
                            onChange={(e) => {
                                setSortBy(e.target.value);
                                setPage(1);
                            }}
                            className="input-field w-full"
                        >
                            <option value="-createdAt">Newest First</option>
                            <option value="createdAt">Oldest First</option>
                            <option value="title">Name (A-Z)</option>
                            <option value="-title">Name (Z-A)</option>
                            <option value="status">Status</option>
                        </select>
                    </div>
                </div>

                {/* Loading State */}
                {isLoading && (
                    <div className="grid gap-6">
                        {Array.from({ length: 3 }, (_, i) => (
                            <SkeletonCard key={`skeleton-${i}`} />
                        ))}
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
                        <p className="text-red-700">Failed to load launches: {error.message}</p>
                    </div>
                )}

                {/* Filters */}
                <div className="mb-6 flex flex-wrap gap-2 items-center">
                    <button
                        onClick={() => {
                            setStatusFilter('');
                            setPage(1);
                        }}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${statusFilter === ''
                            ? 'bg-primary-500 text-white'
                            : 'bg-white text-gray-700 border border-gray-300 hover:bg-green-50'
                            }`}
                    >
                        All
                    </button>
                    {statuses.map((status) => (
                        <button
                            key={status}
                            onClick={() => {
                                setStatusFilter(status);
                                setPage(1);
                            }}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors capitalize whitespace-nowrap ${statusFilter === status
                                ? 'bg-primary-500 text-white'
                                : 'bg-white text-gray-700 border border-gray-300 hover:bg-green-50'
                                }`}
                        >
                            {status}
                        </button>
                    ))}
                    {(statusFilter || searchTerm) && (
                        <button
                            onClick={() => {
                                setStatusFilter('');
                                setSearchTerm('');
                                setPage(1);
                            }}
                            className="ml-auto px-4 py-2 text-sm text-gray-600 hover:text-gray-900 underline"
                        >
                            Clear Filters
                        </button>
                    )}
                </div>

                {/* Launches Grid */}
                {!isLoading && launches.length > 0 ? (
                    <div className="grid gap-6">
                        {launches.map((launch) => {
                            const getBadgeClass = (status) => {
                                switch (status) {
                                    case 'active':
                                        return 'bg-green-100 text-green-800';
                                    case 'planning':
                                        return 'bg-yellow-100 text-yellow-800';
                                    case 'completed':
                                        return 'bg-purple-100 text-purple-800';
                                    case 'draft':
                                        return 'bg-gray-100 text-gray-800';
                                    case 'cancelled':
                                        return 'bg-red-100 text-red-800';
                                    default:
                                        return 'bg-gray-100 text-gray-800';
                                }
                            };
                            const badgeClass = getBadgeClass(launch.status);

                            return (
                                <Link key={launch._id} to={`/launches/${launch._id}`}>
                                    <div className="card hover:shadow-lg transition-shadow">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="flex-1">
                                                <h3 className="text-xl font-bold text-gray-900">{launch.title}</h3>
                                                <p className="text-gray-600 mt-2 text-sm">{launch.description}</p>
                                            </div>
                                            <span className={`badge whitespace-nowrap ml-4 ${badgeClass}`}>
                                                {launch.status}
                                            </span>
                                        </div>

                                        {/* Progress Bar */}
                                        {launch.progress !== undefined && (
                                            <div className="mb-4">
                                                <div className="flex justify-between items-center mb-2">
                                                    <span className="text-sm font-medium text-gray-700">Progress</span>
                                                    <span className="text-sm font-bold text-primary-600">{launch.progress}%</span>
                                                </div>
                                                <div className="w-full bg-gray-200 rounded-full h-2">
                                                    <div
                                                        className="bg-primary-600 h-2 rounded-full transition-all"
                                                        style={{ width: `${launch.progress}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Meta Info */}
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                            <div>
                                                <p className="text-gray-500">Target Date</p>
                                                <p className="font-semibold text-gray-900">
                                                    {launch.targetDate ? new Date(launch.targetDate).toLocaleDateString() : 'Not set'}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500">Type</p>
                                                <p className="font-semibold text-gray-900 capitalize">
                                                    {launch.productType ? launch.productType.replace('-', ' ') : 'N/A'}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500">Budget</p>
                                                <p className="font-semibold text-gray-900">
                                                    {launch.budget?.amount
                                                        ? `${launch.budget.currency || 'NGN'} ${launch.budget.amount.toLocaleString()}`
                                                        : 'Not set'}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500">Progress</p>
                                                <p className="font-semibold text-gray-900">
                                                    {launch.progress || 0}%
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                ) : (
                    <div className="card text-center py-12">
                        <p className="text-gray-600 mb-4">No launches found with this filter</p>
                        <button
                            onClick={() => {
                                setStatusFilter('');
                                setSearchTerm('');
                                setPage(1);
                            }}
                            className="btn-primary"
                        >
                            View All Launches
                        </button>
                    </div>
                )}

                {/* Pagination */}
                {!isLoading && pagination && pagination.totalPages > 1 && (
                    <Pagination
                        currentPage={page}
                        totalPages={pagination.totalPages}
                        totalItems={pagination.total}
                        itemsPerPage={limit}
                        onPageChange={setPage}
                        onItemsPerPageChange={(newLimit) => {
                            setLimit(newLimit);
                            setPage(1);
                        }}
                        showItemsPerPage={true}
                    />
                )}
            </div>
        </div>
    );
}
