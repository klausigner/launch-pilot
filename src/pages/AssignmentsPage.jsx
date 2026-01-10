import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAssignments, useUpdateAssignmentStatus, useAddAssignmentCommunication, useSubmitAssignmentReview, useLaunches, usePartners } from '../hooks/useQueries';
import { ArrowLeft, MessageSquare, Star, CheckCircle, Clock, XCircle, Send } from 'lucide-react';

export default function AssignmentsPage() {
    const [statusFilter, setStatusFilter] = useState('');
    const [launchFilter, setLaunchFilter] = useState('');
    const [selectedAssignment, setSelectedAssignment] = useState(null);
    const [showMessageForm, setShowMessageForm] = useState(false);
    const [showReviewForm, setShowReviewForm] = useState(false);
    const [message, setMessage] = useState('');
    const [review, setReview] = useState({ rating: 5, comment: '' });

    const { data: assignmentsData = [], isLoading, refetch } = useAssignments({
        status: statusFilter || undefined,
        launchId: launchFilter || undefined,
    });
    const assignments = Array.isArray(assignmentsData) ? assignmentsData : [];

    const { data: launchesData } = useLaunches({ limit: 1000 }); // Get all launches for filter
    const launches = launchesData?.launches || (Array.isArray(launchesData) ? launchesData : []);

    const { data: partnersData } = usePartners({ limit: 1000 }); // Get all partners for filter
    const partners = partnersData?.partners || (Array.isArray(partnersData) ? partnersData : []);

    const { mutate: updateStatus, isPending: isUpdatingStatus } = useUpdateAssignmentStatus();
    const { mutate: addCommunication, isPending: isSendingMessage } = useAddAssignmentCommunication();
    const { mutate: submitReview, isPending: isSubmittingReview } = useSubmitAssignmentReview();

    const getStatusBadge = (status) => {
        const statusMap = {
            pending: { color: 'bg-yellow-100 text-yellow-800', icon: <Clock size={16} />, label: 'Pending' },
            accepted: { color: 'bg-blue-100 text-blue-800', icon: <CheckCircle size={16} />, label: 'Accepted' },
            'in-progress': { color: 'bg-primary-100 text-primary-800', icon: <Clock size={16} />, label: 'In Progress' },
            completed: { color: 'bg-green-100 text-green-800', icon: <CheckCircle size={16} />, label: 'Completed' },
            cancelled: { color: 'bg-red-100 text-red-800', icon: <XCircle size={16} />, label: 'Cancelled' },
        };
        const statusInfo = statusMap[status] || statusMap.pending;
        return (
            <span className={`badge ${statusInfo.color} flex items-center gap-1`}>
                {statusInfo.icon}
                {statusInfo.label}
            </span>
        );
    };

    const getLaunchName = (launchId) => {
        const launch = launches.find(l => l._id === launchId);
        return launch?.title || 'Unknown Launch';
    };

    const getPartnerName = (partnerId) => {
        const partner = partners.find(p => p._id === partnerId);
        return partner?.userId?.name || 'Unknown Partner';
    };

    const handleStatusChange = (assignmentId, newStatus) => {
        // Skip if it's a temporary ID from optimistic updates
        if (!assignmentId || assignmentId.startsWith('temp-')) {
            return;
        }

        updateStatus(
            { assignmentId, status: newStatus },
            {
                onSuccess: () => {
                    refetch();
                },
                onError: (error) => {
                    showError(error.response?.data?.message || 'Failed to update status', 'Error');
                },
            }
        );
    };

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!message.trim()) {
            showError('Please enter a message', 'Validation Error');
            return;
        }

        addCommunication(
            {
                assignmentId: selectedAssignment._id,
                message: message.trim(),
            },
            {
                onSuccess: () => {
                    setMessage('');
                    setShowMessageForm(false);
                    setSelectedAssignment(null);
                    refetch();
                },
                onError: (error) => {
                    showError(error.response?.data?.message || 'Failed to send message', 'Error');
                },
            }
        );
    };

    const handleSubmitReview = (e) => {
        e.preventDefault();
        if (!review.comment.trim() || review.comment.length < 10) {
            showError('Please enter a review comment (at least 10 characters)', 'Validation Error');
            return;
        }

        const assignmentId = selectedAssignment._id || selectedAssignment.id;
        if (!assignmentId || assignmentId.startsWith('temp-')) {
            showError('Assignment is still being created. Please wait...', 'Validation Error');
            return;
        }

        submitReview(
            {
                assignmentId,
                rating: review.rating,
                comment: review.comment.trim(),
            },
            {
                onSuccess: () => {
                    setReview({ rating: 5, comment: '' });
                    setShowReviewForm(false);
                    setSelectedAssignment(null);
                    refetch();
                },
                onError: (error) => {
                    showError(error.response?.data?.message || 'Failed to submit review', 'Error');
                },
            }
        );
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-green-100 py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center py-12">
                        <p className="text-gray-600">Loading assignments...</p>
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
                    <Link to="/dashboard" className="text-primary-600 hover:text-primary-700 font-medium mb-4 inline-flex items-center gap-2">
                        <ArrowLeft size={18} />
                        Back to Dashboard
                    </Link>
                    <h1 className="text-3xl font-bold text-gray-900">Partner Assignments</h1>
                    <p className="text-gray-600 mt-2">Manage partner assignments for your launches</p>
                </div>

                {/* Filters */}
                <div className="card mb-8">
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Filter by Status
                            </label>
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="input-field w-full"
                            >
                                <option value="">All Statuses</option>
                                <option value="pending">Pending</option>
                                <option value="accepted">Accepted</option>
                                <option value="in-progress">In Progress</option>
                                <option value="completed">Completed</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Filter by Launch
                            </label>
                            <select
                                value={launchFilter}
                                onChange={(e) => setLaunchFilter(e.target.value)}
                                className="input-field w-full"
                            >
                                <option value="">All Launches</option>
                                {launches.map((launch) => (
                                    <option key={launch._id} value={launch._id}>
                                        {launch.title}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Assignments List */}
                {assignments.length > 0 ? (
                    <div className="space-y-4">
                        {assignments.map((assignment) => (
                            <div key={assignment._id} className="card">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <h3 className="text-xl font-bold text-gray-900">
                                                {getPartnerName(assignment.partnerId)}
                                            </h3>
                                            {getStatusBadge(assignment.status)}
                                        </div>
                                        <div className="space-y-1 text-sm text-gray-600">
                                            <p>
                                                <span className="font-medium">Launch:</span>{' '}
                                                <Link
                                                    to={`/launches/${assignment.launchId}`}
                                                    className="text-primary-600 hover:text-primary-700"
                                                >
                                                    {getLaunchName(assignment.launchId)}
                                                </Link>
                                            </p>
                                            <p>
                                                <span className="font-medium">Service:</span>{' '}
                                                <span className="capitalize">{assignment.service}</span>
                                            </p>
                                            {assignment.budget && (
                                                <p>
                                                    <span className="font-medium">Budget:</span>{' '}
                                                    {assignment.budget.currency} {assignment.budget.amount?.toLocaleString()}
                                                </p>
                                            )}
                                            {assignment.timeline && (
                                                <p>
                                                    <span className="font-medium">Timeline:</span>{' '}
                                                    {assignment.timeline.startDate && (
                                                        <>
                                                            {new Date(assignment.timeline.startDate).toLocaleDateString()}
                                                            {assignment.timeline.endDate && (
                                                                <> - {new Date(assignment.timeline.endDate).toLocaleDateString()}</>
                                                            )}
                                                        </>
                                                    )}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        {assignment.status !== 'completed' && assignment.status !== 'cancelled' && !assignment._id?.startsWith('temp-') && (
                                            <select
                                                value={assignment.status}
                                                onChange={(e) => {
                                                    const assignmentId = assignment._id || assignment.id;
                                                    if (assignmentId && !assignmentId.startsWith('temp-')) {
                                                        handleStatusChange(assignmentId, e.target.value);
                                                    }
                                                }}
                                                disabled={isUpdatingStatus || assignment._id?.startsWith('temp-')}
                                                className="input-field text-sm"
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="accepted">Accepted</option>
                                                <option value="in-progress">In Progress</option>
                                                <option value="completed">Completed</option>
                                                <option value="cancelled">Cancelled</option>
                                            </select>
                                        )}
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => {
                                                    setSelectedAssignment(assignment);
                                                    setShowMessageForm(true);
                                                }}
                                                className="btn-outline text-sm flex items-center gap-1"
                                            >
                                                <MessageSquare size={16} />
                                                Message
                                            </button>
                                            {assignment.status === 'completed' && !assignment.reviewed && (
                                                <button
                                                    onClick={() => {
                                                        setSelectedAssignment(assignment);
                                                        setShowReviewForm(true);
                                                    }}
                                                    className="btn-outline text-sm flex items-center gap-1"
                                                >
                                                    <Star size={16} />
                                                    Review
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Deliverables */}
                                {assignment.deliverables && assignment.deliverables.length > 0 && (
                                    <div className="mt-4 pt-4 border-t border-gray-200">
                                        <h4 className="font-medium text-gray-900 mb-2">Deliverables</h4>
                                        <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                                            {assignment.deliverables.map((deliverable, idx) => (
                                                <li key={idx}>{deliverable}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {/* Communication History */}
                                {assignment.communication && assignment.communication.length > 0 && (
                                    <div className="mt-4 pt-4 border-t border-gray-200">
                                        <h4 className="font-medium text-gray-900 mb-2">Messages</h4>
                                        <div className="space-y-2 max-h-40 overflow-y-auto">
                                            {assignment.communication.map((msg, idx) => (
                                                <div key={idx} className="p-2 bg-green-50 rounded text-sm">
                                                    <p className="text-gray-700">{msg.message}</p>
                                                    <p className="text-xs text-gray-500 mt-1">
                                                        {new Date(msg.timestamp).toLocaleString()}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="card text-center py-12">
                        <p className="text-gray-600 mb-4">No assignments found</p>
                        <Link to="/partners" className="btn-primary">
                            Find Partners
                        </Link>
                    </div>
                )}

                {/* Message Form Modal */}
                {showMessageForm && selectedAssignment && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-lg max-w-md w-full p-6">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-xl font-bold text-gray-900">Send Message</h3>
                                <button
                                    onClick={() => {
                                        setShowMessageForm(false);
                                        setSelectedAssignment(null);
                                        setMessage('');
                                    }}
                                    className="text-gray-500 hover:text-gray-700"
                                >
                                    <X size={24} />
                                </button>
                            </div>
                            <p className="text-sm text-gray-600 mb-4">
                                Send a message to {getPartnerName(selectedAssignment.partnerId)}
                            </p>
                            <form onSubmit={handleSendMessage} className="space-y-4">
                                <textarea
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    className="input-field w-full h-32"
                                    placeholder="Your message..."
                                    required
                                />
                                <div className="flex gap-2">
                                    <button type="submit" disabled={isSendingMessage} className="btn-primary flex-1 flex items-center justify-center gap-2">
                                        <Send size={16} />
                                        {isSendingMessage ? 'Sending...' : 'Send'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowMessageForm(false);
                                            setSelectedAssignment(null);
                                            setMessage('');
                                        }}
                                        className="btn-secondary"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Review Form Modal */}
                {showReviewForm && selectedAssignment && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-lg max-w-md w-full p-6">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-xl font-bold text-gray-900">Submit Review</h3>
                                <button
                                    onClick={() => {
                                        setShowReviewForm(false);
                                        setSelectedAssignment(null);
                                        setReview({ rating: 5, comment: '' });
                                    }}
                                    className="text-gray-500 hover:text-gray-700"
                                >
                                    <X size={24} />
                                </button>
                            </div>
                            <p className="text-sm text-gray-600 mb-4">
                                Review {getPartnerName(selectedAssignment.partnerId)}
                            </p>
                            <form onSubmit={handleSubmitReview} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Rating
                                    </label>
                                    <div className="flex gap-1">
                                        {[1, 2, 3, 4, 5].map((rating) => (
                                            <button
                                                key={rating}
                                                type="button"
                                                onClick={() => setReview({ ...review, rating })}
                                                className={`p-2 ${review.rating >= rating ? 'text-yellow-500' : 'text-gray-300'}`}
                                            >
                                                <Star size={24} className={review.rating >= rating ? 'fill-current' : ''} />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Comment
                                    </label>
                                    <textarea
                                        value={review.comment}
                                        onChange={(e) => setReview({ ...review, comment: e.target.value })}
                                        className="input-field w-full h-32"
                                        placeholder="Share your experience..."
                                        required
                                        minLength={10}
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        {review.comment.length}/500 characters (minimum 10)
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <button type="submit" disabled={isSubmittingReview} className="btn-primary flex-1">
                                        {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowReviewForm(false);
                                            setSelectedAssignment(null);
                                            setReview({ rating: 5, comment: '' });
                                        }}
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
    );
}

