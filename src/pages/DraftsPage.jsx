import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDrafts, useCreateDraft, useDeleteDraft, useRegenerateDraft, usePublishDraft, useUpdateDraft, useLaunchDetail } from '../hooks/useQueries';
import { FileText, Sparkles, Trash2, RefreshCw, Send, Edit2, X } from 'lucide-react';

export default function DraftsPage() {
    const { id } = useParams();
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [editingDraft, setEditingDraft] = useState(null);
    const [selectedPlatform, setSelectedPlatform] = useState('twitter');
    const [generateWithAI, setGenerateWithAI] = useState(true);
    const [editContent, setEditContent] = useState({});

    const { data: launch } = useLaunchDetail(id);
    const { data: draftsData = [], isLoading, error, refetch } = useDrafts(id);
    const drafts = Array.isArray(draftsData) ? draftsData : [];

    const { mutate: createDraft, isPending: isCreating } = useCreateDraft();
    const { mutate: deleteDraft, isPending: isDeleting } = useDeleteDraft();
    const { mutate: regenerateDraft, isPending: isRegenerating } = useRegenerateDraft();
    const { mutate: publishDraft, isPending: isPublishing } = usePublishDraft();
    const { mutate: updateDraft, isPending: isUpdating } = useUpdateDraft();

    const platforms = [
        { value: 'producthunt', label: 'Product Hunt', icon: '🚀' },
        { value: 'twitter', label: 'Twitter', icon: '🐦' },
        { value: 'linkedin', label: 'LinkedIn', icon: '💼' },
    ];

    const handleCreateDraft = (e) => {
        e.preventDefault();
        createDraft(
            {
                launchId: id,
                platform: selectedPlatform,
                generateWithAI,
            },
            {
                onSuccess: () => {
                    setShowCreateForm(false);
                    setSelectedPlatform('twitter');
                    setGenerateWithAI(true);
                    refetch();
                },
                onError: (error) => {
                    showError(error.response?.data?.message || 'Failed to create draft', 'Error');
                },
            }
        );
    };

    const handleDelete = (draftId) => {
        if (window.confirm('Are you sure you want to delete this draft?')) {
            deleteDraft(
                { draftId, launchId: id },
                {
                    onSuccess: () => {
                        refetch();
                    },
                }
            );
        }
    };

    const handleRegenerate = (draftId) => {
        if (window.confirm('Regenerate this draft with AI? This will overwrite the current content.')) {
            regenerateDraft(draftId, {
                onSuccess: () => {
                    refetch();
                },
                onError: (error) => {
                    showError(error.response?.data?.message || 'Failed to regenerate draft', 'Error');
                },
            });
        }
    };

    const handlePublish = (draftId) => {
        if (window.confirm('Publish this draft? This will mark it as published.')) {
            publishDraft(draftId, {
                onSuccess: () => {
                    refetch();
                },
                onError: (error) => {
                    showError(error.response?.data?.message || 'Failed to publish draft', 'Error');
                },
            });
        }
    };

    const handleEdit = (draft) => {
        setEditingDraft(draft);
        setEditContent({
            content: draft.content || {},
            status: draft.status || 'draft',
        });
    };

    const handleSaveEdit = (e) => {
        e.preventDefault();
        updateDraft(
            {
                draftId: editingDraft._id,
                data: editContent,
            },
            {
                onSuccess: () => {
                    setEditingDraft(null);
                    setEditContent({});
                    refetch();
                },
                onError: (error) => {
                    showError(error.response?.data?.message || 'Failed to update draft', 'Error');
                },
            }
        );
    };

    const getStatusBadge = (status) => {
        const statusMap = {
            draft: { color: 'bg-gray-100 text-gray-800', label: 'Draft' },
            scheduled: { color: 'bg-yellow-100 text-yellow-800', label: 'Scheduled' },
            published: { color: 'bg-green-100 text-green-800', label: 'Published' },
        };
        const statusInfo = statusMap[status] || statusMap.draft;
        return (
            <span className={`badge ${statusInfo.color} text-xs`}>
                {statusInfo.label}
            </span>
        );
    };

    const getPlatformIcon = (platform) => {
        const platformInfo = platforms.find(p => p.value === platform);
        return platformInfo?.icon || '📝';
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-green-100 py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center py-12">
                        <p className="text-gray-600">Loading drafts...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-green-100 py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <p className="text-red-700">Failed to load drafts: {error.message}</p>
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
                        <h1 className="text-3xl font-bold text-gray-900">Content Drafts</h1>
                        <p className="text-gray-600 mt-2">
                            Manage content drafts for {launch?.title || 'this launch'}
                        </p>
                    </div>
                    <button
                        onClick={() => setShowCreateForm(true)}
                        className="btn-primary flex items-center gap-2"
                    >
                        <FileText size={20} />
                        Create Draft
                    </button>
                </div>

                {/* Create Draft Form */}
                {showCreateForm && (
                    <div className="card mb-8">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold text-gray-900">Create New Draft</h2>
                            <button
                                onClick={() => {
                                    setShowCreateForm(false);
                                    setSelectedPlatform('twitter');
                                    setGenerateWithAI(true);
                                }}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleCreateDraft}>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Platform
                                </label>
                                <div className="grid grid-cols-3 gap-3">
                                    {platforms.map((platform) => (
                                        <button
                                            key={platform.value}
                                            type="button"
                                            onClick={() => setSelectedPlatform(platform.value)}
                                            className={`p-4 border-2 rounded-lg text-center transition-colors ${selectedPlatform === platform.value
                                                ? 'border-primary-500 bg-primary-50'
                                                : 'border-gray-200 hover:border-gray-300'
                                                }`}
                                        >
                                            <div className="text-2xl mb-1">{platform.icon}</div>
                                            <div className="text-sm font-medium">{platform.label}</div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="mb-4">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={generateWithAI}
                                        onChange={(e) => setGenerateWithAI(e.target.checked)}
                                        className="rounded"
                                    />
                                    <span className="text-sm font-medium text-gray-700 flex items-center gap-2">
                                        <Sparkles size={16} className="text-primary-600" />
                                        Generate with AI
                                    </span>
                                </label>
                                <p className="text-xs text-gray-500 mt-1 ml-6">
                                    AI will generate optimized content based on your launch details
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    type="submit"
                                    disabled={isCreating}
                                    className="btn-primary"
                                >
                                    {isCreating ? 'Creating...' : 'Create Draft'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowCreateForm(false);
                                        setSelectedPlatform('twitter');
                                        setGenerateWithAI(true);
                                    }}
                                    className="btn-secondary"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Drafts List */}
                {drafts.length > 0 ? (
                    <div className="grid gap-6">
                        {drafts.map((draft) => (
                            <div key={draft._id} className="card">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-3">
                                        <span className="text-3xl">{getPlatformIcon(draft.platform)}</span>
                                        <div>
                                            <h3 className="text-lg font-bold text-gray-900 capitalize">
                                                {draft.platform.replace('producthunt', 'Product Hunt')}
                                            </h3>
                                            <p className="text-sm text-gray-600">
                                                Created {new Date(draft.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {getStatusBadge(draft.status)}
                                        <div className="flex gap-1">
                                            <button
                                                onClick={() => handleEdit(draft)}
                                                className="p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                                title="Edit"
                                            >
                                                <Edit2 size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleRegenerate(draft._id)}
                                                disabled={isRegenerating}
                                                className="p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                                title="Regenerate with AI"
                                            >
                                                <RefreshCw size={18} className={isRegenerating ? 'animate-spin' : ''} />
                                            </button>
                                            {draft.status !== 'published' && (
                                                <button
                                                    onClick={() => handlePublish(draft._id)}
                                                    disabled={isPublishing}
                                                    className="p-2 text-green-600 hover:text-green-700 hover:bg-green-100 rounded-lg transition-colors"
                                                    title="Publish"
                                                >
                                                    <Send size={18} />
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleDelete(draft._id)}
                                                disabled={isDeleting}
                                                className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Delete"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Draft Content */}
                                {editingDraft?._id === draft._id ? (
                                    <form onSubmit={handleSaveEdit} className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Content
                                            </label>
                                            {draft.platform === 'twitter' && (
                                                <textarea
                                                    value={editContent.content?.text || ''}
                                                    onChange={(e) =>
                                                        setEditContent({
                                                            ...editContent,
                                                            content: { ...editContent.content, text: e.target.value },
                                                        })
                                                    }
                                                    className="input-field w-full h-32"
                                                    placeholder="Tweet content..."
                                                />
                                            )}
                                            {draft.platform === 'linkedin' && (
                                                <textarea
                                                    value={editContent.content?.text || ''}
                                                    onChange={(e) =>
                                                        setEditContent({
                                                            ...editContent,
                                                            content: { ...editContent.content, text: e.target.value },
                                                        })
                                                    }
                                                    className="input-field w-full h-40"
                                                    placeholder="LinkedIn post content..."
                                                />
                                            )}
                                            {draft.platform === 'producthunt' && (
                                                <div className="space-y-2">
                                                    <input
                                                        type="text"
                                                        value={editContent.content?.tagline || ''}
                                                        onChange={(e) =>
                                                            setEditContent({
                                                                ...editContent,
                                                                content: { ...editContent.content, tagline: e.target.value },
                                                            })
                                                        }
                                                        className="input-field w-full"
                                                        placeholder="Tagline"
                                                    />
                                                    <textarea
                                                        value={editContent.content?.description || ''}
                                                        onChange={(e) =>
                                                            setEditContent({
                                                                ...editContent,
                                                                content: { ...editContent.content, description: e.target.value },
                                                            })
                                                        }
                                                        className="input-field w-full h-32"
                                                        placeholder="Description"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Status
                                            </label>
                                            <select
                                                value={editContent.status}
                                                onChange={(e) => setEditContent({ ...editContent, status: e.target.value })}
                                                className="input-field w-full"
                                            >
                                                <option value="draft">Draft</option>
                                                <option value="scheduled">Scheduled</option>
                                                <option value="published">Published</option>
                                            </select>
                                        </div>
                                        <div className="flex gap-2">
                                            <button type="submit" disabled={isUpdating} className="btn-primary">
                                                {isUpdating ? 'Saving...' : 'Save Changes'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingDraft(null);
                                                    setEditContent({});
                                                }}
                                                className="btn-secondary"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <div className="bg-green-100 rounded-lg p-4 border border-gray-200">
                                        {draft.platform === 'twitter' && (
                                            <p className="text-gray-800 whitespace-pre-wrap">
                                                {draft.content?.text || 'No content'}
                                            </p>
                                        )}
                                        {draft.platform === 'linkedin' && (
                                            <p className="text-gray-800 whitespace-pre-wrap">
                                                {draft.content?.text || 'No content'}
                                            </p>
                                        )}
                                        {draft.platform === 'producthunt' && (
                                            <div className="space-y-2">
                                                {draft.content?.tagline && (
                                                    <h4 className="font-bold text-gray-900">{draft.content.tagline}</h4>
                                                )}
                                                {draft.content?.description && (
                                                    <p className="text-gray-800">{draft.content.description}</p>
                                                )}
                                            </div>
                                        )}
                                        {draft.generatedBy === 'ai' && (
                                            <div className="mt-2 flex items-center gap-1 text-xs text-primary-600">
                                                <Sparkles size={12} />
                                                <span>AI Generated</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="card text-center py-12">
                        <FileText size={48} className="mx-auto text-gray-400 mb-4" />
                        <p className="text-gray-600 mb-4">No drafts yet. Create your first content draft!</p>
                        <button onClick={() => setShowCreateForm(true)} className="btn-primary">
                            Create Draft
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

