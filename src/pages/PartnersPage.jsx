import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { usePartners } from '../hooks/useQueries';
import { useDebounce } from '../hooks/useDebounce';
import Pagination from '../components/Pagination';
import { SkeletonCard } from '../components/Skeleton';

export default function PartnersPage() {
    const [searchParams, setSearchParams] = useSearchParams();

    // Initialize state from URL params
    const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
    const [selectedService, setSelectedService] = useState(searchParams.get('service') || '');
    const [sortBy, setSortBy] = useState(searchParams.get('sort') || '-createdAt');
    const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
    const [limit, setLimit] = useState(Number(searchParams.get('limit')) || 12);

    const debouncedSearch = useDebounce(searchTerm, 300);

    // Update URL params when filters change
    useEffect(() => {
        const params = new URLSearchParams();
        if (searchTerm) params.set('search', searchTerm);
        if (selectedService) params.set('service', selectedService);
        if (sortBy !== '-createdAt') params.set('sort', sortBy);
        if (page > 1) params.set('page', page.toString());
        if (limit !== 12) params.set('limit', limit.toString());
        setSearchParams(params, { replace: true });
    }, [searchTerm, selectedService, sortBy, page, limit, setSearchParams]);

    // Fetch partners from API using TanStack Query
    const { data: partnersData, isLoading, error } = usePartners({
        service: selectedService || undefined,
        search: debouncedSearch || undefined,
        sort: sortBy,
        page,
        limit,
    });

    // Handle paginated response
    const partners = partnersData?.partners || (Array.isArray(partnersData) ? partnersData : []);
    const pagination = partnersData?.pagination;
    const totalPartners = pagination?.total || partners.length;

    // Helper function to format pricing
    const formatPricing = (partner) => {
        if (partner.pricing?.hourly) {
            return `${partner.pricing.currency || 'NGN'} ${partner.pricing.hourly.toLocaleString()}/hr`;
        }
        if (partner.pricing?.project) {
            return `${partner.pricing.currency || 'NGN'} ${partner.pricing.project.toLocaleString()}/project`;
        }
        return 'Contact for pricing';
    };

    // Available services for filtering
    const services = ['design', 'marketing', 'development', 'content', 'consulting'];

    // Helper function to get location display
    const getLocation = (partner) => {
        const countryMap = {
            'NG': 'Nigeria',
            'GH': 'Ghana',
            'KE': 'Kenya',
            'ZA': 'South Africa',
            'EG': 'Egypt',
        };
        const country = countryMap[partner.location?.country] || partner.location?.country || 'Africa';
        const city = partner.location?.city;
        return city ? `${city}, ${country}` : country;
    };

    return (
        <div className="min-h-screen bg-green-100 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Find Partners</h1>
                    <p className="text-gray-600 mt-2">
                        Connect with verified experts to execute your launch ({totalPartners} available)
                    </p>
                </div>

                {/* Loading State */}
                {isLoading && (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {Array.from({ length: 6 }, (_, i) => (
                            <SkeletonCard key={`skeleton-partner-${i}`} />
                        ))}
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
                        <p className="text-red-700">Failed to load partners: {error.message}</p>
                    </div>
                )}

                {/* Search and Filters */}
                <div className="mb-8 bg-white p-6 rounded-lg shadow-sm">
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                        <input
                            type="text"
                            placeholder="Search partners by name or service..."
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setPage(1);
                            }}
                            className="input-field w-full"
                        />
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
                            <option value="-rating">Rating (High to Low)</option>
                            <option value="rating">Rating (Low to High)</option>
                            <option value="userId.name">Name (A-Z)</option>
                            <option value="-userId.name">Name (Z-A)</option>
                        </select>
                    </div>
                    <div className="flex flex-wrap gap-3 items-center">
                        <button
                            onClick={() => {
                                setSelectedService('');
                                setPage(1);
                            }}
                            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors capitalize ${!selectedService ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            All Services
                        </button>
                        {services.map((service) => {
                            const isSelected = selectedService === service;
                            const buttonClass = isSelected ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200';
                            return (
                                <button
                                    key={service}
                                    onClick={() => {
                                        setSelectedService(isSelected ? '' : service);
                                        setPage(1);
                                    }}
                                    className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors capitalize ${buttonClass}`}
                                >
                                    {service}
                                </button>
                            );
                        })}
                        {(searchTerm || selectedService) && (
                            <button
                                onClick={() => {
                                    setSearchTerm('');
                                    setSelectedService('');
                                    setPage(1);
                                }}
                                className="ml-auto px-4 py-2 text-sm text-gray-600 hover:text-gray-900 underline"
                            >
                                Clear Filters
                            </button>
                        )}
                    </div>
                </div>

                {/* Partners Grid */}
                {!isLoading && partners.length > 0 ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {partners.map((partner) => (
                            <div key={partner._id} className="card hover:shadow-lg transition-shadow">
                                {/* Header */}
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <h3 className="text-lg font-bold text-gray-900">{partner.userId?.name || 'Partner'}</h3>
                                            {partner.verified && (
                                                <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-semibold">✓ Verified</span>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-600">{getLocation(partner)}</p>
                                    </div>
                                    <span className="text-4xl">👤</span>
                                </div>

                                {/* Bio */}
                                <p className="text-gray-700 text-sm mb-4 line-clamp-3">{partner.bio || 'Professional service provider'}</p>

                                {/* Rating */}
                                <div className="flex items-center mb-4">
                                    <span className="text-yellow-500 font-bold">⭐ {partner.rating?.toFixed(1) || '0.0'}</span>
                                    <span className="text-gray-600 text-sm ml-2">({partner.totalReviews || 0} reviews)</span>
                                </div>

                                {/* Services */}
                                {partner.services && partner.services.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mb-4">
                                        {partner.services.map((service) => (
                                            <span key={service} className="badge bg-primary-100 text-primary-800 text-xs capitalize">
                                                {service}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                {/* Availability */}
                                <div className="mb-4">
                                    <span className={`text-xs font-semibold px-2 py-1 rounded capitalize ${partner.availability === 'available' ? 'bg-green-100 text-green-800' :
                                        partner.availability === 'busy' ? 'bg-yellow-100 text-yellow-800' :
                                            'bg-gray-100 text-gray-800'
                                        }`}>
                                        {partner.availability || 'available'}
                                    </span>
                                </div>

                                {/* Rate */}
                                <p className="text-sm font-semibold text-gray-900 mb-4">{formatPricing(partner)}</p>

                                {/* CTA */}
                                <Link to={`/partners/${partner._id}`} className="btn-primary w-full text-center block">
                                    View Profile
                                </Link>
                            </div>
                        ))}
                    </div>
                ) : !isLoading && (
                    <div className="card text-center py-12">
                        <p className="text-gray-600 mb-4">
                            {partners.length === 0 ? 'No partners available yet' : 'No partners found matching your criteria'}
                        </p>
                        {(searchTerm || selectedService) && (
                            <button
                                onClick={() => {
                                    setSearchTerm('');
                                    setSelectedService('');
                                    setPage(1);
                                }}
                                className="btn-primary"
                            >
                                Clear Filters
                            </button>
                        )}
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

                {/* Stats */}
                {!isLoading && totalPartners > 0 && (
                    <div className="mt-12 grid md:grid-cols-3 gap-6">
                        <div className="card text-center">
                            <div className="text-4xl font-bold text-primary-600 mb-2">{totalPartners}</div>
                            <p className="text-gray-600">Available Partners</p>
                        </div>
                        <div className="card text-center">
                            <div className="text-4xl font-bold text-primary-600 mb-2">
                                {partners.length > 0
                                    ? (partners.reduce((sum, p) => sum + (p.rating || 0), 0) / partners.length).toFixed(1)
                                    : '0.0'}⭐
                            </div>
                            <p className="text-gray-600">Average Rating</p>
                        </div>
                        <div className="card text-center">
                            <div className="text-4xl font-bold text-primary-600 mb-2">
                                {partners.reduce((sum, p) => sum + (p.totalReviews || 0), 0)}
                            </div>
                            <p className="text-gray-600">Total Reviews</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
