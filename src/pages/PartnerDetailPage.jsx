import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { usePartnerDetail } from '../hooks/useQueries';
import { useToast } from '../contexts/ToastContext';
import { ArrowLeft, Mail, Globe, MapPin, Star, CheckCircle, Clock, XCircle, X } from 'lucide-react';

export default function PartnerDetailPage() {
    const { id } = useParams();
    const { info } = useToast();
    const [showContactForm, setShowContactForm] = useState(false);

    const { data: partner, isLoading, error } = usePartnerDetail(id);

    const getLocation = () => {
        const countryMap = {
            'NG': 'Nigeria',
            'GH': 'Ghana',
            'KE': 'Kenya',
            'ZA': 'South Africa',
            'EG': 'Egypt',
        };
        const country = countryMap[partner?.location?.country] || partner?.location?.country || 'Africa';
        const city = partner?.location?.city;
        return city ? `${city}, ${country}` : country;
    };

    const formatPricing = () => {
        if (partner?.pricing?.hourly) {
            return `${partner.pricing.currency || 'NGN'} ${partner.pricing.hourly.toLocaleString()}/hr`;
        }
        if (partner?.pricing?.project) {
            return `${partner.pricing.currency || 'NGN'} ${partner.pricing.project.toLocaleString()}/project`;
        }
        return 'Contact for pricing';
    };

    const getAvailabilityBadge = () => {
        const availability = partner?.availability || 'available';
        const badges = {
            available: { color: 'bg-green-100 text-green-800', icon: <CheckCircle size={16} />, label: 'Available' },
            busy: { color: 'bg-yellow-100 text-yellow-800', icon: <Clock size={16} />, label: 'Busy' },
            unavailable: { color: 'bg-red-100 text-red-800', icon: <XCircle size={16} />, label: 'Unavailable' },
        };
        const badge = badges[availability] || badges.available;
        return (
            <span className={`badge ${badge.color} flex items-center gap-1`}>
                {badge.icon}
                {badge.label}
            </span>
        );
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-green-100 py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center py-12">
                        <p className="text-gray-600">Loading partner details...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error || !partner) {
        return (
            <div className="min-h-screen bg-green-100 py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                        <p className="text-red-700 mb-4">Failed to load partner: {error?.message || 'Partner not found'}</p>
                        <Link to="/partners" className="btn-primary">
                            Back to Partners
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-green-100 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Back Button */}
                <Link to="/partners" className="text-primary-600 hover:text-primary-700 font-medium mb-6 inline-flex items-center gap-2">
                    <ArrowLeft size={18} />
                    Back to Partners
                </Link>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2">
                        {/* Header Card */}
                        <div className="card mb-8">
                            <div className="flex items-start justify-between mb-6">
                                <div className="flex items-start gap-4">
                                    <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center text-4xl">
                                        {partner.userId?.name?.charAt(0) || '👤'}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-3 mb-2">
                                            <h1 className="text-3xl font-bold text-gray-900">
                                                {partner.userId?.name || 'Partner'}
                                            </h1>
                                            {partner.verified && (
                                                <span className="badge bg-green-100 text-green-800 flex items-center gap-1">
                                                    <CheckCircle size={16} />
                                                    Verified
                                                </span>
                                            )}
                                            {getAvailabilityBadge()}
                                        </div>
                                        <div className="flex items-center gap-4 text-gray-600">
                                            {partner.location && (
                                                <div className="flex items-center gap-1">
                                                    <MapPin size={16} />
                                                    <span>{getLocation()}</span>
                                                </div>
                                            )}
                                            {partner.website && (
                                                <a
                                                    href={partner.website}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-1 text-primary-600 hover:text-primary-700"
                                                >
                                                    <Globe size={16} />
                                                    <span>Website</span>
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Rating */}
                            <div className="flex items-center gap-2 mb-4">
                                <div className="flex items-center">
                                    <Star size={20} className="text-yellow-500 fill-yellow-500" />
                                    <span className="text-xl font-bold text-gray-900 ml-1">
                                        {partner.rating?.toFixed(1) || '0.0'}
                                    </span>
                                </div>
                                <span className="text-gray-600">
                                    ({partner.totalReviews || 0} review{partner.totalReviews !== 1 ? 's' : ''})
                                </span>
                            </div>

                            {/* Bio */}
                            {partner.bio && (
                                <div className="mb-6">
                                    <h2 className="text-lg font-bold text-gray-900 mb-2">About</h2>
                                    <p className="text-gray-700 leading-relaxed">{partner.bio}</p>
                                </div>
                            )}

                            {/* Services */}
                            {partner.services && partner.services.length > 0 && (
                                <div>
                                    <h2 className="text-lg font-bold text-gray-900 mb-3">Services</h2>
                                    <div className="flex flex-wrap gap-2">
                                        {partner.services.map((service) => (
                                            <span
                                                key={service}
                                                className="badge bg-primary-100 text-primary-800 capitalize"
                                            >
                                                {service}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Portfolio/Work Samples */}
                        {partner.portfolio && partner.portfolio.length > 0 && (
                            <div className="card mb-8">
                                <h2 className="text-2xl font-bold text-gray-900 mb-6">Portfolio</h2>
                                <div className="grid md:grid-cols-2 gap-4">
                                    {partner.portfolio.map((item, index) => (
                                        <div key={index} className="border border-gray-200 rounded-lg p-4">
                                            {item.image && (
                                                <img
                                                    src={item.image}
                                                    alt={item.title || 'Portfolio item'}
                                                    className="w-full h-48 object-cover rounded-lg mb-3"
                                                />
                                            )}
                                            {item.title && (
                                                <h3 className="font-bold text-gray-900 mb-1">{item.title}</h3>
                                            )}
                                            {item.description && (
                                                <p className="text-sm text-gray-600">{item.description}</p>
                                            )}
                                            {item.url && (
                                                <a
                                                    href={item.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-primary-600 hover:text-primary-700 text-sm mt-2 inline-block"
                                                >
                                                    View Project →
                                                </a>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Reviews */}
                        {partner.reviews && partner.reviews.length > 0 && (
                            <div className="card">
                                <h2 className="text-2xl font-bold text-gray-900 mb-6">Reviews</h2>
                                <div className="space-y-4">
                                    {partner.reviews.map((review, index) => (
                                        <div key={index} className="border-b border-gray-200 pb-4 last:border-0">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                                                        {review.userName?.charAt(0) || 'U'}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-900">{review.userName || 'Anonymous'}</p>
                                                        <div className="flex items-center gap-1">
                                                            {[...Array(5)].map((_, i) => (
                                                                <Star
                                                                    key={i}
                                                                    size={14}
                                                                    className={i < (review.rating || 0) ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}
                                                                />
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                                <span className="text-sm text-gray-500">
                                                    {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : ''}
                                                </span>
                                            </div>
                                            {review.comment && (
                                                <p className="text-gray-700 mt-2">{review.comment}</p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="card sticky top-8">
                            <h2 className="text-xl font-bold text-gray-900 mb-6">Contact & Pricing</h2>

                            {/* Pricing */}
                            <div className="mb-6">
                                <h3 className="text-sm font-medium text-gray-700 mb-2">Pricing</h3>
                                <p className="text-2xl font-bold text-primary-600">{formatPricing()}</p>
                            </div>

                            {/* Availability */}
                            <div className="mb-6">
                                <h3 className="text-sm font-medium text-gray-700 mb-2">Availability</h3>
                                {getAvailabilityBadge()}
                            </div>

                            {/* Contact Button */}
                            <button
                                onClick={() => setShowContactForm(true)}
                                className="btn-primary w-full mb-4"
                            >
                                Contact Partner
                            </button>

                            {/* Assign Button */}
                            <button
                                onClick={() => {
                                    // TODO: Navigate to assignment creation
                                    info('Assignment feature coming soon', 'Coming Soon');
                                }}
                                className="btn-outline w-full"
                            >
                                Assign to Launch
                            </button>

                            {/* Contact Form Modal */}
                            {showContactForm && (
                                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                                    <div className="bg-white rounded-lg max-w-md w-full p-6">
                                        <div className="flex justify-between items-center mb-4">
                                            <h3 className="text-xl font-bold text-gray-900">Contact Partner</h3>
                                            <button
                                                onClick={() => setShowContactForm(false)}
                                                className="text-gray-500 hover:text-gray-700"
                                            >
                                                <X size={24} />
                                            </button>
                                        </div>
                                        <p className="text-gray-600 mb-4">
                                            Send a message to {partner.userId?.name || 'this partner'}
                                        </p>
                                        <form className="space-y-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Your Message
                                                </label>
                                                <textarea
                                                    className="input-field w-full h-32"
                                                    placeholder="Hi, I'm interested in working with you on..."
                                                />
                                            </div>
                                            <div className="flex gap-2">
                                                <button type="submit" className="btn-primary flex-1">
                                                    Send Message
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setShowContactForm(false)}
                                                    className="btn-secondary"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

