import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useCreateLaunch } from '../hooks/useQueries';
import { useToast } from '../contexts/ToastContext';
import { validateLaunchForm } from '../utils/validation';

export default function LaunchNewPage() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { success, error: showError } = useToast();

    const { mutate: createLaunch, isPending: isCreating } = useCreateLaunch();

    const [formErrors, setFormErrors] = useState({});

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        productType: 'saas',
        markets: ['NG'],
        budget: {
            amount: '',
            currency: 'NGN',
        },
        targetDate: '',
        websiteUrl: '',
        tags: [],
    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        // Clear error for this field when user types
        if (formErrors[name]) {
            setFormErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[name];
                return newErrors;
            });
        }

        if (name === 'budgetAmount') {
            setFormData(prev => ({
                ...prev,
                budget: { ...prev.budget, amount: value }
            }));
        } else if (name === 'budgetCurrency') {
            setFormData(prev => ({
                ...prev,
                budget: { ...prev.budget, currency: value }
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleGeneratePlan = async () => {
        if (!formData.title || !formData.description) {
            showError('Please fill in title and description', 'Validation Error');
            return;
        }

        setIsGeneratingPlan(true);
        generatePlan(
            {
                title: formData.title,
                description: formData.description,
                productType: formData.productType,
                targetDate: formData.targetDate,
                markets: formData.markets,
                budget: formData.budget,
            },
            {
                onSuccess: (data) => {
                    setGeneratedPlan(data);
                    setIsGeneratingPlan(false);
                },
                onError: () => {
                    setIsGeneratingPlan(false);
                    showError('Failed to generate plan', 'Error');
                },
            }
        );
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // Validate form
        const validation = validateLaunchForm(formData);
        if (!validation.valid) {
            setFormErrors(validation.errors);
            showError('Please fix the errors in the form', 'Validation Error');
            return;
        }

        const launchData = {
            title: formData.title,
            description: formData.description,
            productType: formData.productType,
            targetDate: formData.targetDate,
            markets: formData.markets,
            budget: formData.budget.amount ? {
                amount: parseFloat(formData.budget.amount),
                currency: formData.budget.currency,
            } : undefined,
            websiteUrl: formData.websiteUrl || undefined,
            tags: formData.tags.length > 0 ? formData.tags : undefined,
        };

        createLaunch(launchData, {
            onSuccess: async (data) => {
                success('Launch created successfully!', 'Success');
                // Invalidate and refetch launches
                await queryClient.invalidateQueries({ queryKey: ["launches"] });
                // Navigate to the new launch detail page
                setTimeout(() => {
                    navigate(`/launches/${data._id}`);
                }, 500);
            },
            onError: (error) => {
                const errorMsg = error.response?.data?.message || 'Failed to create launch';
                const errors = error.response?.data?.errors;
                if (errors && Array.isArray(errors)) {
                    const errorMessages = errors.map(e => e.message).join(', ');
                    showError(errorMessages, 'Error');
                } else {
                    showError(errorMsg, 'Error');
                }
            },
        });
    };

    return (
        <div className="min-h-screen bg-green-100 py-8">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Back button */}
                <Link to="/launches" className="text-primary-600 hover:text-primary-700 font-medium mb-6 inline-block">
                    ← Back to Launches
                </Link>

                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-gray-900">Create New Launch</h1>
                    <p className="text-gray-600 mt-2">Plan and configure your product launch with AI-powered insights</p>
                </div>

                {/* Main Form */}
                <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-8">
                    {/* Form Section */}
                    <div className="lg:col-span-2">
                        <div className="card">
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">Launch Details</h2>

                            {/* Title */}
                            <div className="mb-6">
                                <label className="block text-sm font-semibold text-gray-900 mb-2">
                                    Product/Launch Title *
                                </label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="e.g., Mobile Banking App Launch"
                                    className={`input-field w-full ${formErrors.title ? 'border-red-500 focus:ring-red-500' : ''}`}
                                    required
                                />
                                {formErrors.title && (
                                    <p className="text-red-600 text-sm mt-1">{formErrors.title}</p>
                                )}
                            </div>

                            {/* Description */}
                            <div className="mb-6">
                                <label className="block text-sm font-semibold text-gray-900 mb-2">
                                    Description *
                                </label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Describe your product and launch goals..."
                                    className={`input-field w-full h-24 resize-none ${formErrors.description ? 'border-red-500 focus:ring-red-500' : ''}`}
                                    required
                                ></textarea>
                                {formErrors.description && (
                                    <p className="text-red-600 text-sm mt-1">{formErrors.description}</p>
                                )}
                            </div>

                            {/* Product Type */}
                            <div className="grid md:grid-cols-2 gap-6 mb-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                                        Product Type *
                                    </label>
                                    <select
                                        name="productType"
                                        value={formData.productType}
                                        onChange={handleChange}
                                        className="input-field w-full"
                                    >
                                        <option value="saas">SaaS</option>
                                        <option value="mobile-app">Mobile App</option>
                                        <option value="web-app">Web App</option>
                                        <option value="physical-product">Physical Product</option>
                                        <option value="service">Service</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                                        Target Markets
                                    </label>
                                    <select
                                        name="markets"
                                        multiple
                                        value={formData.markets}
                                        onChange={(e) => {
                                            const selected = Array.from(e.target.selectedOptions, option => option.value);
                                            setFormData(prev => ({ ...prev, markets: selected }));
                                        }}
                                        className="input-field w-full"
                                    >
                                        <option value="NG">Nigeria</option>
                                        <option value="GH">Ghana</option>
                                        <option value="KE">Kenya</option>
                                        <option value="ZA">South Africa</option>
                                        <option value="EG">Egypt</option>
                                    </select>
                                    <p className="text-xs text-gray-600 mt-1">Hold Ctrl/Cmd to select multiple</p>
                                </div>
                            </div>

                            {/* Budget and Date */}
                            <div className="grid md:grid-cols-2 gap-6 mb-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                                        Budget
                                    </label>
                                    <div className="grid grid-cols-3 gap-2">
                                        <input
                                            type="number"
                                            name="budgetAmount"
                                            value={formData.budget.amount}
                                            onChange={handleChange}
                                            placeholder="Amount"
                                            className="input-field col-span-2"
                                        />
                                        <select
                                            name="budgetCurrency"
                                            value={formData.budget.currency}
                                            onChange={handleChange}
                                            className="input-field"
                                        >
                                            <option value="NGN">NGN</option>
                                            <option value="GHS">GHS</option>
                                            <option value="USD">USD</option>
                                            <option value="KES">KES</option>
                                            <option value="ZAR">ZAR</option>
                                            <option value="EGP">EGP</option>
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                                        Target Launch Date *
                                    </label>
                                    <input
                                        type="date"
                                        name="targetDate"
                                        value={formData.targetDate}
                                        onChange={handleChange}
                                        className={`input-field w-full ${formErrors.targetDate ? 'border-red-500 focus:ring-red-500' : ''}`}
                                        required
                                    />
                                    {formErrors.targetDate && (
                                        <p className="text-red-600 text-sm mt-1">{formErrors.targetDate}</p>
                                    )}
                                </div>
                            </div>

                            {/* Website URL */}
                            <div className="mb-6">
                                <label className="block text-sm font-semibold text-gray-900 mb-2">
                                    Website URL (Optional)
                                </label>
                                <input
                                    type="url"
                                    name="websiteUrl"
                                    value={formData.websiteUrl || ''}
                                    onChange={handleChange}
                                    placeholder="https://yourproduct.com"
                                    className={`input-field w-full ${formErrors.websiteUrl ? 'border-red-500 focus:ring-red-500' : ''}`}
                                />
                                {formErrors.websiteUrl ? (
                                    <p className="text-red-600 text-sm mt-1">{formErrors.websiteUrl}</p>
                                ) : (
                                    <p className="text-sm text-gray-600 mt-1">Link to your product website</p>
                                )}
                            </div>

                            {/* Info about plan generation */}
                            <div className="p-4 bg-green-100 border border-green-300 rounded-lg mb-6">
                                <p className="text-sm text-green-900 font-semibold mb-1">💡 AI Launch Plan</p>
                                <p className="text-xs text-green-800">
                                    After creating your launch, you can generate an AI-powered launch plan from the launch detail page. This will help you organize tasks, set timelines, and get expert recommendations.
                                </p>
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={isCreating}
                                className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isCreating ? 'Creating Launch...' : 'Create Launch'}
                            </button>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div>
                        <div className="card sticky top-8">
                            <div className="text-center py-8">
                                <div className="text-4xl mb-4">🎯</div>
                                <h3 className="font-semibold text-gray-900 mb-2">Create Your Launch</h3>
                                <p className="text-sm text-gray-600 mb-6">
                                    Fill in the details below and click "Create Launch" to get started. You can generate an AI-powered launch plan after creating the launch.
                                </p>
                                <div className="space-y-2 text-sm text-left">
                                    <p className="font-semibold text-gray-900">After creation, you can:</p>
                                    <ul className="space-y-1 text-gray-700">
                                        <li>✓ Generate AI launch plan</li>
                                        <li>✓ Add tasks and milestones</li>
                                        <li>✓ Find partners</li>
                                        <li>✓ Track analytics</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
