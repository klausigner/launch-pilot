import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useLaunchPageById, useCreateLaunchPage, useUpdateLaunchPage, usePublishLaunchPage, useGetLaunchPageSubscribers, useNotifyLaunchPageSubscribers, useLaunchDetail } from '../hooks/useQueries';
import { Save, Eye, Send, Users, Globe, X, Plus, Trash2 } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { formatCustomUrl, validateCustomUrl } from '../utils/validation';

export default function LaunchPageEditor() {
    const { id, pageId } = useParams();
    const navigate = useNavigate();
    const { success, error: showError } = useToast();
    const [activeTab, setActiveTab] = useState('content');
    const [showSubscribers, setShowSubscribers] = useState(false);

    const { data: launch } = useLaunchDetail(id);
    const { data: launchPage, isLoading: isLoadingPage } = useLaunchPageById(pageId);
    const { data: subscribers = [] } = useGetLaunchPageSubscribers(pageId);

    const { mutate: createLaunchPage, isPending: isCreating } = useCreateLaunchPage();
    const { mutate: updateLaunchPage, isPending: isUpdating } = useUpdateLaunchPage();
    const { mutate: publishLaunchPage, isPending: isPublishing } = usePublishLaunchPage();
    const { mutate: notifySubscribers, isPending: isNotifying } = useNotifyLaunchPageSubscribers();

    const [formData, setFormData] = useState({
        customUrl: '',
        content: {
            headline: '',
            subheadline: '',
            features: [],
            testimonials: [],
            cta: {
                text: 'Get Early Access',
                url: '',
            },
        },
        theme: {
            primaryColor: '#22c55e',
            font: 'Inter',
        },
        seo: {
            title: '',
            description: '',
            keywords: [],
        },
    });

    useEffect(() => {
        if (launchPage) {
            setFormData({
                customUrl: launchPage.customUrl || '',
                content: {
                    headline: launchPage.content?.headline || '',
                    subheadline: launchPage.content?.subheadline || '',
                    features: launchPage.content?.features || [],
                    testimonials: launchPage.content?.testimonials || [],
                    cta: launchPage.content?.cta || { text: 'Get Early Access', url: '' },
                },
                theme: {
                    primaryColor: launchPage.theme?.primaryColor || '#22c55e',
                    font: launchPage.theme?.font || 'Inter',
                },
                seo: {
                    title: launchPage.seo?.title || '',
                    description: launchPage.seo?.description || '',
                    keywords: launchPage.seo?.keywords || [],
                },
            });
        } else if (launch) {
            // Initialize with launch data
            setFormData(prev => ({
                ...prev,
                content: {
                    ...prev.content,
                    headline: launch.title || '',
                    subheadline: launch.description || '',
                },
                seo: {
                    ...prev.seo,
                    title: launch.title || '',
                    description: launch.description || '',
                },
            }));
        }
    }, [launchPage, launch]);

    const handleChange = (path, value) => {
        const keys = path.split('.');
        setFormData(prev => {
            const newData = { ...prev };
            let current = newData;
            for (let i = 0; i < keys.length - 1; i++) {
                current[keys[i]] = { ...current[keys[i]] };
                current = current[keys[i]];
            }
            current[keys[keys.length - 1]] = value;
            return newData;
        });
    };

    const handleAddFeature = () => {
        setFormData(prev => ({
            ...prev,
            content: {
                ...prev.content,
                features: [...prev.content.features, { title: '', description: '', icon: '✨' }],
            },
        }));
    };

    const handleRemoveFeature = (index) => {
        setFormData(prev => ({
            ...prev,
            content: {
                ...prev.content,
                features: prev.content.features.filter((_, i) => i !== index),
            },
        }));
    };

    const handleUpdateFeature = (index, field, value) => {
        setFormData(prev => ({
            ...prev,
            content: {
                ...prev.content,
                features: prev.content.features.map((f, i) =>
                    i === index ? { ...f, [field]: value } : f
                ),
            },
        }));
    };

    const handleAddTestimonial = () => {
        setFormData(prev => ({
            ...prev,
            content: {
                ...prev.content,
                testimonials: [...prev.content.testimonials, { name: '', role: '', quote: '', avatar: '' }],
            },
        }));
    };

    const handleRemoveTestimonial = (index) => {
        setFormData(prev => ({
            ...prev,
            content: {
                ...prev.content,
                testimonials: prev.content.testimonials.filter((_, i) => i !== index),
            },
        }));
    };

    const handleUpdateTestimonial = (index, field, value) => {
        setFormData(prev => ({
            ...prev,
            content: {
                ...prev.content,
                testimonials: prev.content.testimonials.map((t, i) =>
                    i === index ? { ...t, [field]: value } : t
                ),
            },
        }));
    };

    const handleSave = () => {
        // Validate customUrl if it's provided
        if (formData.customUrl) {
            const customUrlValidation = validateCustomUrl(formData.customUrl, false);
            if (!customUrlValidation.valid) {
                showError(customUrlValidation.error, 'Validation Error');
                return;
            }
        }

        if (pageId) {
            updateLaunchPage(
                { pageId, data: formData },
                {
                    onSuccess: () => {
                        success('Launch page updated successfully!', 'Success');
                    },
                    onError: (error) => {
                        showError(error.response?.data?.message || 'Failed to update launch page', 'Error');
                    },
                }
            );
        } else {
            // Ensure content.headline exists before creating
            if (!formData.content?.headline) {
                showError('Please enter a headline for your launch page', 'Validation Error');
                return;
            }

            // Format customUrl before submission
            const formattedCustomUrl = formData.customUrl ? formatCustomUrl(formData.customUrl) : '';

            createLaunchPage(
                {
                    launchId: id,
                    customUrl: formattedCustomUrl || undefined,
                    content: formData.content,
                    theme: formData.theme,
                    seo: formData.seo,
                },
                {
                    onSuccess: (data) => {
                        navigate(`/launches/${id}/launch-page/${data._id}`);
                    },
                    onError: (error) => {
                        showError(error.response?.data?.message || 'Failed to create launch page', 'Error');
                    },
                }
            );
        }
    };

    const handlePublish = () => {
        if (!pageId) {
            showError('Please save the page first', 'Validation Error');
            return;
        }
        if (window.confirm('Publish this launch page? It will be visible to the public.')) {
            publishLaunchPage(pageId, {
                onSuccess: () => {
                    success('Launch page published successfully!', 'Success');
                },
                onError: (error) => {
                    showError(error.response?.data?.message || 'Failed to publish launch page', 'Error');
                },
            });
        }
    };

    const handleNotify = () => {
        if (window.confirm(`Send notification email to ${subscribers.length} subscribers?`)) {
            notifySubscribers(pageId, {
                onSuccess: () => {
                    success('Notifications sent successfully!', 'Success');
                },
                onError: (error) => {
                    showError(error.response?.data?.message || 'Failed to send notifications', 'Error');
                },
            });
        }
    };

    const publicUrl = launchPage?.customUrl
        ? `${window.location.origin}/launch/${launchPage.customUrl}`
        : '';

    if (isLoadingPage && pageId) {
        return (
            <div className="min-h-screen bg-green-100 py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center py-12">
                        <p className="text-gray-600">Loading launch page...</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-green-100 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <Link to={`/launches/${id}`} className="text-primary-600 hover:text-primary-700 font-medium mb-2 inline-block">
                            ← Back to Launch
                        </Link>
                        <h1 className="text-3xl font-bold text-gray-900">
                            {pageId ? 'Edit Launch Page' : 'Create Launch Page'}
                        </h1>
                        <p className="text-gray-600 mt-2">
                            {launch?.title || 'Launch page editor'}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        {publicUrl && launchPage?.published && (
                            <a
                                href={publicUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-outline flex items-center gap-2"
                            >
                                <Eye size={18} />
                                View Public Page
                            </a>
                        )}
                        <button
                            onClick={handleSave}
                            disabled={isUpdating || isCreating}
                            className="btn-primary flex items-center gap-2"
                        >
                            <Save size={18} />
                            {isUpdating || isCreating ? 'Saving...' : 'Save'}
                        </button>
                        {pageId && (
                            <button
                                onClick={handlePublish}
                                disabled={isPublishing || launchPage?.published}
                                className={`flex items-center gap-2 ${launchPage?.published ? 'btn-secondary' : 'btn-primary'}`}
                            >
                                <Globe size={18} />
                                {launchPage?.published ? 'Published' : isPublishing ? 'Publishing...' : 'Publish'}
                            </button>
                        )}
                    </div>
                </div>

                {/* Tabs */}
                <div className="mb-6 border-b border-gray-200">
                    <div className="flex gap-4">
                        {['content', 'theme', 'seo', 'subscribers'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`pb-3 px-1 font-medium capitalize transition-colors ${activeTab === tab
                                    ? 'text-primary-600 border-b-2 border-primary-600'
                                    : 'text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Editor */}
                    <div className="lg:col-span-2">
                        {activeTab === 'content' && (
                            <div className="space-y-6">
                                <div className="card">
                                    <h2 className="text-xl font-bold text-gray-900 mb-4">Headline & Subheadline</h2>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Headline
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.content.headline}
                                                onChange={(e) => handleChange('content.headline', e.target.value)}
                                                className="input-field w-full"
                                                placeholder="Your amazing product headline"
                                                maxLength={100}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Subheadline
                                            </label>
                                            <textarea
                                                value={formData.content.subheadline}
                                                onChange={(e) => handleChange('content.subheadline', e.target.value)}
                                                className="input-field w-full h-24"
                                                placeholder="Describe your product in a few sentences"
                                                maxLength={200}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="card">
                                    <div className="flex justify-between items-center mb-4">
                                        <h2 className="text-xl font-bold text-gray-900">Features</h2>
                                        <button onClick={handleAddFeature} className="btn-primary text-sm flex items-center gap-1">
                                            <Plus size={16} />
                                            Add Feature
                                        </button>
                                    </div>
                                    <div className="space-y-4">
                                        {formData.content.features.map((feature, index) => (
                                            <div key={index} className="p-4 bg-green-50 rounded-lg border border-gray-200">
                                                <div className="flex justify-between items-start mb-3">
                                                    <input
                                                        type="text"
                                                        value={feature.icon || ''}
                                                        onChange={(e) => handleUpdateFeature(index, 'icon', e.target.value)}
                                                        className="w-12 text-center input-field"
                                                        placeholder="✨"
                                                    />
                                                    <button
                                                        onClick={() => handleRemoveFeature(index)}
                                                        className="text-red-600 hover:text-red-700"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                                <input
                                                    type="text"
                                                    value={feature.title || ''}
                                                    onChange={(e) => handleUpdateFeature(index, 'title', e.target.value)}
                                                    className="input-field w-full mb-2"
                                                    placeholder="Feature title"
                                                />
                                                <textarea
                                                    value={feature.description || ''}
                                                    onChange={(e) => handleUpdateFeature(index, 'description', e.target.value)}
                                                    className="input-field w-full h-20"
                                                    placeholder="Feature description"
                                                />
                                            </div>
                                        ))}
                                        {formData.content.features.length === 0 && (
                                            <p className="text-gray-500 text-center py-8">No features added yet</p>
                                        )}
                                    </div>
                                </div>

                                <div className="card">
                                    <div className="flex justify-between items-center mb-4">
                                        <h2 className="text-xl font-bold text-gray-900">Testimonials</h2>
                                        <button onClick={handleAddTestimonial} className="btn-primary text-sm flex items-center gap-1">
                                            <Plus size={16} />
                                            Add Testimonial
                                        </button>
                                    </div>
                                    <div className="space-y-4">
                                        {formData.content.testimonials.map((testimonial, index) => (
                                            <div key={index} className="p-4 bg-green-50 rounded-lg border border-gray-200">
                                                <div className="flex justify-between items-start mb-3">
                                                    <h3 className="font-medium text-gray-900">Testimonial {index + 1}</h3>
                                                    <button
                                                        onClick={() => handleRemoveTestimonial(index)}
                                                        className="text-red-600 hover:text-red-700"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                                <div className="grid grid-cols-2 gap-2 mb-2">
                                                    <input
                                                        type="text"
                                                        value={testimonial.name || ''}
                                                        onChange={(e) => handleUpdateTestimonial(index, 'name', e.target.value)}
                                                        className="input-field"
                                                        placeholder="Name"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={testimonial.role || ''}
                                                        onChange={(e) => handleUpdateTestimonial(index, 'role', e.target.value)}
                                                        className="input-field"
                                                        placeholder="Role"
                                                    />
                                                </div>
                                                <textarea
                                                    value={testimonial.quote || ''}
                                                    onChange={(e) => handleUpdateTestimonial(index, 'quote', e.target.value)}
                                                    className="input-field w-full h-24 mb-2"
                                                    placeholder="Testimonial quote"
                                                />
                                                <input
                                                    type="text"
                                                    value={testimonial.avatar || ''}
                                                    onChange={(e) => handleUpdateTestimonial(index, 'avatar', e.target.value)}
                                                    className="input-field w-full"
                                                    placeholder="Avatar URL (optional)"
                                                />
                                            </div>
                                        ))}
                                        {formData.content.testimonials.length === 0 && (
                                            <p className="text-gray-500 text-center py-8">No testimonials added yet</p>
                                        )}
                                    </div>
                                </div>

                                <div className="card">
                                    <h2 className="text-xl font-bold text-gray-900 mb-4">Call to Action</h2>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Button Text
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.content.cta.text}
                                                onChange={(e) => handleChange('content.cta.text', e.target.value)}
                                                className="input-field w-full"
                                                placeholder="Get Early Access"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Button URL
                                            </label>
                                            <input
                                                type="url"
                                                value={formData.content.cta.url}
                                                onChange={(e) => handleChange('content.cta.url', e.target.value)}
                                                className="input-field w-full"
                                                placeholder="https://..."
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'theme' && (
                            <div className="space-y-6">
                                <div className="card">
                                    <h2 className="text-xl font-bold text-gray-900 mb-4">Theme Settings</h2>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Primary Color
                                            </label>
                                            <div className="flex gap-3">
                                                <input
                                                    type="color"
                                                    value={formData.theme.primaryColor}
                                                    onChange={(e) => handleChange('theme.primaryColor', e.target.value)}
                                                    className="w-20 h-10 rounded border border-gray-300"
                                                />
                                                <input
                                                    type="text"
                                                    value={formData.theme.primaryColor}
                                                    onChange={(e) => handleChange('theme.primaryColor', e.target.value)}
                                                    className="input-field flex-1"
                                                    placeholder="#22c55e"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Font Family
                                            </label>
                                            <select
                                                value={formData.theme.font}
                                                onChange={(e) => handleChange('theme.font', e.target.value)}
                                                className="input-field w-full"
                                            >
                                                <option value="Inter">Inter</option>
                                                <option value="Roboto">Roboto</option>
                                                <option value="Poppins">Poppins</option>
                                                <option value="Open Sans">Open Sans</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'seo' && (
                            <div className="space-y-6">
                                <div className="card">
                                    <h2 className="text-xl font-bold text-gray-900 mb-4">SEO Settings</h2>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Page Title
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.seo.title}
                                                onChange={(e) => handleChange('seo.title', e.target.value)}
                                                className="input-field w-full"
                                                placeholder="SEO page title"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Meta Description
                                            </label>
                                            <textarea
                                                value={formData.seo.description}
                                                onChange={(e) => handleChange('seo.description', e.target.value)}
                                                className="input-field w-full h-24"
                                                placeholder="SEO meta description"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'subscribers' && pageId && (
                            <div className="card">
                                <div className="flex justify-between items-center mb-4">
                                    <h2 className="text-xl font-bold text-gray-900">Email Subscribers</h2>
                                    <button
                                        onClick={handleNotify}
                                        disabled={isNotifying || subscribers.length === 0}
                                        className="btn-primary text-sm flex items-center gap-2"
                                    >
                                        <Send size={16} />
                                        {isNotifying ? 'Sending...' : 'Notify All'}
                                    </button>
                                </div>
                                {subscribers.length > 0 ? (
                                    <div className="space-y-2">
                                        {subscribers.map((sub, index) => (
                                            <div key={index} className="p-3 bg-green-50 rounded-lg flex justify-between items-center">
                                                <div>
                                                    <p className="font-medium text-gray-900">{sub.email}</p>
                                                    {sub.name && <p className="text-sm text-gray-600">{sub.name}</p>}
                                                </div>
                                                <span className="text-xs text-gray-500">
                                                    {new Date(sub.subscribedAt).toLocaleDateString()}
                                                </span>
                                            </div>
                                        ))}
                                        <p className="text-sm text-gray-600 mt-4">
                                            Total: {subscribers.length} subscriber{subscribers.length !== 1 ? 's' : ''}
                                        </p>
                                    </div>
                                ) : (
                                    <p className="text-gray-500 text-center py-8">No subscribers yet</p>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Preview/Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="card sticky top-8">
                            <h2 className="text-lg font-bold text-gray-900 mb-4">Settings</h2>
                            {!pageId && (
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Custom URL Slug
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.customUrl}
                                        onChange={(e) => {
                                            const formatted = formatCustomUrl(e.target.value);
                                            handleChange('customUrl', formatted);
                                        }}
                                        className="input-field w-full"
                                        placeholder="my-launch-page"
                                        pattern="[a-z0-9-]+"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        Only lowercase letters, numbers, and hyphens. Cannot start or end with a hyphen.
                                    </p>
                                </div>
                            )}
                            {pageId && (
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Public URL
                                    </label>
                                    {publicUrl ? (
                                        <div className="p-3 bg-green-50 rounded-lg">
                                            <a
                                                href={publicUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-primary-600 hover:text-primary-700 text-sm break-all"
                                            >
                                                {publicUrl}
                                            </a>
                                        </div>
                                    ) : (
                                        <p className="text-sm text-gray-500">Publish to get public URL</p>
                                    )}
                                </div>
                            )}
                            {pageId && (
                                <div className="mb-4">
                                    <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                                        <span className="text-sm font-medium text-gray-700">Status</span>
                                        <span className={`badge ${launchPage?.published ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                            {launchPage?.published ? 'Published' : 'Draft'}
                                        </span>
                                    </div>
                                </div>
                            )}
                            {pageId && launchPage?.analytics && (
                                <div className="mb-4">
                                    <h3 className="text-sm font-medium text-gray-700 mb-2">Analytics</h3>
                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-600">Views</span>
                                            <span className="text-sm font-medium">{launchPage.analytics.views || 0}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-600">Signups</span>
                                            <span className="text-sm font-medium">{launchPage.analytics.signups || 0}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-600">Conversion</span>
                                            <span className="text-sm font-medium">
                                                {launchPage.analytics.conversionRate?.toFixed(1) || 0}%
                                            </span>
                                        </div>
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

