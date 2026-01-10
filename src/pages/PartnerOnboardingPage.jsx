import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useCheckPartnerStatus, useCreatePartnerProfile } from '../hooks/useQueries';
import { useToast } from '../contexts/ToastContext';
import { ArrowLeft, ArrowRight, Check, Plus, X } from 'lucide-react';

export default function PartnerOnboardingPage() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { success, error: showError } = useToast();
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState({
        services: [],
        pricing: {
            hourly: '',
            project: '',
            currency: 'NGN',
        },
        location: {
            country: '',
            city: '',
        },
        bio: '',
        portfolio: [],
    });

    const { data: partnerStatus, isLoading: isLoadingStatus } = useCheckPartnerStatus();
    const { mutate: createPartner, isPending: isCreating } = useCreatePartnerProfile();

    const totalSteps = 5;
    const services = ['design', 'marketing', 'development', 'content', 'consulting'];
    const countries = [
        { code: 'NG', name: 'Nigeria' },
        { code: 'GH', name: 'Ghana' },
        { code: 'KE', name: 'Kenya' },
        { code: 'ZA', name: 'South Africa' },
        { code: 'EG', name: 'Egypt' },
    ];

    const handleServiceToggle = (service) => {
        setFormData(prev => ({
            ...prev,
            services: prev.services.includes(service)
                ? prev.services.filter(s => s !== service)
                : [...prev.services, service],
        }));
    };

    const handleAddPortfolioItem = () => {
        setFormData(prev => ({
            ...prev,
            portfolio: [...prev.portfolio, { title: '', url: '', image: '', description: '' }],
        }));
    };

    const handleRemovePortfolioItem = (index) => {
        setFormData(prev => ({
            ...prev,
            portfolio: prev.portfolio.filter((_, i) => i !== index),
        }));
    };

    const handleUpdatePortfolioItem = (index, field, value) => {
        setFormData(prev => ({
            ...prev,
            portfolio: prev.portfolio.map((item, i) =>
                i === index ? { ...item, [field]: value } : item
            ),
        }));
    };

    const handleNext = () => {
        if (currentStep === 1 && formData.services.length === 0) {
            showError('Please select at least one service', 'Validation Error');
            return;
        }
        if (currentStep === 2 && !formData.pricing.hourly && !formData.pricing.project) {
            showError('Please enter at least one pricing option (hourly or project rate)', 'Validation Error');
            return;
        }
        if (currentStep === 3 && !formData.location.country) {
            showError('Please select your country', 'Validation Error');
            return;
        }
        setCurrentStep(prev => Math.min(prev + 1, totalSteps));
    };

    const handlePrevious = () => {
        setCurrentStep(prev => Math.max(prev - 1, 1));
    };

    const handleSubmit = () => {
        if (formData.services.length === 0) {
            showError('Please select at least one service', 'Validation Error');
            return;
        }
        if (!formData.pricing.hourly && !formData.pricing.project) {
            showError('Please enter at least one pricing option', 'Validation Error');
            return;
        }
        if (!formData.location.country) {
            showError('Please select your country', 'Validation Error');
            return;
        }

        const partnerData = {
            services: formData.services,
            pricing: {
                hourly: formData.pricing.hourly ? parseFloat(formData.pricing.hourly) : undefined,
                project: formData.pricing.project ? parseFloat(formData.pricing.project) : undefined,
                currency: formData.pricing.currency,
            },
            location: {
                country: formData.location.country,
                city: formData.location.city || undefined,
            },
            bio: formData.bio || undefined,
            portfolio: formData.portfolio.filter(item => item.title || item.url).length > 0
                ? formData.portfolio.filter(item => item.title || item.url)
                : undefined,
        };

        createPartner(partnerData, {
            onSuccess: async () => {
                // Invalidate and refetch all partner-related queries
                await queryClient.invalidateQueries({ queryKey: ["partners"] });
                await queryClient.invalidateQueries({ queryKey: ["partnerStatus"] });
                await queryClient.refetchQueries({ queryKey: ["partners"] });
                await queryClient.refetchQueries({ queryKey: ["partnerStatus"] });
                // Navigate after a brief delay to ensure queries are refreshed
                setTimeout(() => {
                    navigate('/partners');
                }, 300);
            },
            onError: (error) => {
                showError(error.response?.data?.message || 'Failed to create partner profile', 'Error');
            },
        });
    };

    if (isLoadingStatus) {
        return (
            <div className="min-h-screen bg-green-100 py-8">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center py-12">
                        <p className="text-gray-600">Loading...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (partnerStatus?.isPartner) {
        return (
            <div className="min-h-screen bg-green-100 py-8">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="card text-center py-12">
                        <div className="text-6xl mb-4">✅</div>
                        <h1 className="text-3xl font-bold text-gray-900 mb-4">You're Already a Partner!</h1>
                        <p className="text-gray-600 mb-8">Your partner profile is already set up.</p>
                        <button onClick={() => navigate('/partners')} className="btn-primary">
                            View Partner Profile
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-green-100 py-8">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="text-primary-600 hover:text-primary-700 font-medium mb-4 inline-flex items-center gap-2"
                    >
                        <ArrowLeft size={18} />
                        Back to Dashboard
                    </button>
                    <h1 className="text-3xl font-bold text-gray-900">Become a Partner</h1>
                    <p className="text-gray-600 mt-2">Join our network of verified experts and help founders launch their products</p>
                </div>

                {/* Progress Indicator */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-2">
                        {Array.from({ length: totalSteps }, (_, i) => (
                            <div key={i + 1} className="flex items-center flex-1">
                                <div className="flex flex-col items-center flex-1">
                                    <div
                                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${currentStep > i + 1
                                            ? 'bg-green-500 text-white'
                                            : currentStep === i + 1
                                                ? 'bg-primary-500 text-white'
                                                : 'bg-gray-200 text-gray-600'
                                            }`}
                                    >
                                        {currentStep > i + 1 ? <Check size={20} /> : i + 1}
                                    </div>
                                    <div className="text-xs text-gray-600 mt-2 text-center">
                                        {i === 0 && 'Services'}
                                        {i === 1 && 'Pricing'}
                                        {i === 2 && 'Location'}
                                        {i === 3 && 'Portfolio'}
                                        {i === 4 && 'Review'}
                                    </div>
                                </div>
                                {i < totalSteps - 1 && (
                                    <div
                                        className={`h-1 flex-1 mx-2 ${currentStep > i + 1 ? 'bg-green-500' : 'bg-gray-200'
                                            }`}
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Form Steps */}
                <div className="card">
                    {/* Step 1: Services */}
                    {currentStep === 1 && (
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">Select Your Services</h2>
                            <p className="text-gray-600 mb-6">Choose the services you offer (select at least one)</p>
                            <div className="grid md:grid-cols-2 gap-4">
                                {services.map((service) => (
                                    <button
                                        key={service}
                                        type="button"
                                        onClick={() => handleServiceToggle(service)}
                                        className={`p-4 border-2 rounded-lg text-left transition-colors ${formData.services.includes(service)
                                            ? 'border-primary-500 bg-primary-50'
                                            : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="font-medium capitalize">{service}</span>
                                            {formData.services.includes(service) && (
                                                <Check className="text-primary-600" size={20} />
                                            )}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Step 2: Pricing */}
                    {currentStep === 2 && (
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">Set Your Pricing</h2>
                            <p className="text-gray-600 mb-6">Enter your rates (at least one is required)</p>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Hourly Rate (optional)
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.pricing.hourly}
                                        onChange={(e) =>
                                            setFormData(prev => ({
                                                ...prev,
                                                pricing: { ...prev.pricing, hourly: e.target.value },
                                            }))
                                        }
                                        className="input-field w-full"
                                        placeholder="0"
                                        min="0"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Project Rate (optional)
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.pricing.project}
                                        onChange={(e) =>
                                            setFormData(prev => ({
                                                ...prev,
                                                pricing: { ...prev.pricing, project: e.target.value },
                                            }))
                                        }
                                        className="input-field w-full"
                                        placeholder="0"
                                        min="0"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Currency
                                    </label>
                                    <select
                                        value={formData.pricing.currency}
                                        onChange={(e) =>
                                            setFormData(prev => ({
                                                ...prev,
                                                pricing: { ...prev.pricing, currency: e.target.value },
                                            }))
                                        }
                                        className="input-field w-full"
                                    >
                                        <option value="NGN">NGN - Nigerian Naira</option>
                                        <option value="GHS">GHS - Ghanaian Cedi</option>
                                        <option value="USD">USD - US Dollar</option>
                                        <option value="KES">KES - Kenyan Shilling</option>
                                        <option value="ZAR">ZAR - South African Rand</option>
                                        <option value="EGP">EGP - Egyptian Pound</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Location & Bio */}
                    {currentStep === 3 && (
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">Location & Bio</h2>
                            <p className="text-gray-600 mb-6">Tell us about yourself and your location</p>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Country *
                                    </label>
                                    <select
                                        value={formData.location.country}
                                        onChange={(e) =>
                                            setFormData(prev => ({
                                                ...prev,
                                                location: { ...prev.location, country: e.target.value },
                                            }))
                                        }
                                        className="input-field w-full"
                                        required
                                    >
                                        <option value="">Select country</option>
                                        {countries.map((country) => (
                                            <option key={country.code} value={country.code}>
                                                {country.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        City (optional)
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.location.city}
                                        onChange={(e) =>
                                            setFormData(prev => ({
                                                ...prev,
                                                location: { ...prev.location, city: e.target.value },
                                            }))
                                        }
                                        className="input-field w-full"
                                        placeholder="e.g., Lagos"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Bio (optional but recommended)
                                    </label>
                                    <textarea
                                        value={formData.bio}
                                        onChange={(e) =>
                                            setFormData(prev => ({ ...prev, bio: e.target.value }))
                                        }
                                        className="input-field w-full h-32"
                                        placeholder="Tell us about your experience and expertise..."
                                        maxLength={500}
                                    />
                                    <p className="text-xs text-gray-500 mt-1">{formData.bio.length}/500 characters</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 4: Portfolio */}
                    {currentStep === 4 && (
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">Portfolio (Optional)</h2>
                            <p className="text-gray-600 mb-6">Showcase your previous work</p>
                            <div className="space-y-4">
                                {formData.portfolio.map((item, index) => (
                                    <div key={index} className="p-4 bg-green-100 rounded-lg border border-gray-200">
                                        <div className="flex justify-between items-center mb-3">
                                            <h3 className="font-medium text-gray-900">Portfolio Item {index + 1}</h3>
                                            <button
                                                type="button"
                                                onClick={() => handleRemovePortfolioItem(index)}
                                                className="text-red-600 hover:text-red-700"
                                            >
                                                <X size={18} />
                                            </button>
                                        </div>
                                        <div className="space-y-3">
                                            <input
                                                type="text"
                                                value={item.title}
                                                onChange={(e) => handleUpdatePortfolioItem(index, 'title', e.target.value)}
                                                className="input-field w-full"
                                                placeholder="Project title"
                                            />
                                            <input
                                                type="url"
                                                value={item.url}
                                                onChange={(e) => handleUpdatePortfolioItem(index, 'url', e.target.value)}
                                                className="input-field w-full"
                                                placeholder="Project URL"
                                            />
                                            <input
                                                type="url"
                                                value={item.image}
                                                onChange={(e) => handleUpdatePortfolioItem(index, 'image', e.target.value)}
                                                className="input-field w-full"
                                                placeholder="Image URL (optional)"
                                            />
                                            <textarea
                                                value={item.description}
                                                onChange={(e) => handleUpdatePortfolioItem(index, 'description', e.target.value)}
                                                className="input-field w-full h-20"
                                                placeholder="Description (optional)"
                                            />
                                        </div>
                                    </div>
                                ))}
                                <button
                                    type="button"
                                    onClick={handleAddPortfolioItem}
                                    className="btn-outline w-full flex items-center justify-center gap-2"
                                >
                                    <Plus size={18} />
                                    Add Portfolio Item
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Step 5: Review */}
                    {currentStep === 5 && (
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">Review Your Information</h2>
                            <p className="text-gray-600 mb-6">Please review all information before submitting</p>
                            <div className="space-y-6">
                                <div>
                                    <h3 className="font-bold text-gray-900 mb-2">Services</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {formData.services.map((service) => (
                                            <span key={service} className="badge bg-primary-100 text-primary-800 capitalize">
                                                {service}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-900 mb-2">Pricing</h3>
                                    <p className="text-gray-700">
                                        {formData.pricing.hourly && (
                                            <span>Hourly: {formData.pricing.currency} {parseFloat(formData.pricing.hourly).toLocaleString()}/hr</span>
                                        )}
                                        {formData.pricing.hourly && formData.pricing.project && <span> • </span>}
                                        {formData.pricing.project && (
                                            <span>Project: {formData.pricing.currency} {parseFloat(formData.pricing.project).toLocaleString()}/project</span>
                                        )}
                                    </p>
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-900 mb-2">Location</h3>
                                    <p className="text-gray-700">
                                        {countries.find(c => c.code === formData.location.country)?.name || formData.location.country}
                                        {formData.location.city && `, ${formData.location.city}`}
                                    </p>
                                </div>
                                {formData.bio && (
                                    <div>
                                        <h3 className="font-bold text-gray-900 mb-2">Bio</h3>
                                        <p className="text-gray-700">{formData.bio}</p>
                                    </div>
                                )}
                                {formData.portfolio.filter(item => item.title || item.url).length > 0 && (
                                    <div>
                                        <h3 className="font-bold text-gray-900 mb-2">Portfolio</h3>
                                        <div className="space-y-2">
                                            {formData.portfolio.filter(item => item.title || item.url).map((item, index) => (
                                                <div key={index} className="p-3 bg-green-100 rounded">
                                                    {item.title && <p className="font-medium">{item.title}</p>}
                                                    {item.url && <p className="text-sm text-primary-600">{item.url}</p>}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Navigation Buttons */}
                    <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={handlePrevious}
                            disabled={currentStep === 1}
                            className="btn-outline flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <ArrowLeft size={18} />
                            Previous
                        </button>
                        {currentStep < totalSteps ? (
                            <button
                                type="button"
                                onClick={handleNext}
                                className="btn-primary flex items-center gap-2"
                            >
                                Next
                                <ArrowRight size={18} />
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={handleSubmit}
                                disabled={isCreating}
                                className="btn-primary"
                            >
                                {isCreating ? 'Submitting...' : 'Submit Partner Profile'}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

