import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useLaunchDetail, useTasks, useDeleteLaunch, useCreateTask, useUpdateLaunch, useUpdateTask, useDeleteTask, useAddTaskComment, useAssignments, useCreateAssignment, usePartners } from '../hooks/useQueries';
import { joinLaunchRoom, leaveLaunchRoom, setupTaskListeners, initializeSocket } from '../services/socketService';
import { useToast } from '../contexts/ToastContext';
import { Edit2, X, UserPlus } from 'lucide-react';

export default function LaunchDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { success, error: showError } = useToast();
    const [showAddTask, setShowAddTask] = useState(false);
    const [showEditLaunch, setShowEditLaunch] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [showAssignPartner, setShowAssignPartner] = useState(false);
    const [taskComment, setTaskComment] = useState({});
    const [showCommentForm, setShowCommentForm] = useState(null);
    const [newTask, setNewTask] = useState({
        title: '',
        description: '',
        dueDate: '',
        priority: 'medium',
    });
    const [editLaunchData, setEditLaunchData] = useState({
        title: '',
        description: '',
        status: '',
        targetDate: '',
        budget: { amount: '', currency: 'NGN' },
    });
    const [assignmentData, setAssignmentData] = useState({
        partnerId: '',
        service: 'design',
        budget: { amount: '', currency: 'NGN' },
        deliverables: [],
        timeline: { startDate: '', endDate: '' },
    });

    // Fetch launch detail from API
    // Hook returns launch object with plan merged in (from backend response: { launch, plan })
    const { data: launch, isLoading, error } = useLaunchDetail(id);
    const { data: tasksData = [], refetch: refetchTasks } = useTasks(id);

    // Ensure tasks is always an array
    const tasks = Array.isArray(tasksData) ? tasksData : [];
    const { mutate: deleteLaunch, isPending: isDeleting } = useDeleteLaunch();
    const { mutate: createTask, isPending: isCreatingTask } = useCreateTask();
    const { mutate: updateLaunch, isPending: isUpdatingLaunch } = useUpdateLaunch();
    const { mutate: updateTask, isPending: isUpdatingTask } = useUpdateTask();
    const { mutate: deleteTask, isPending: isDeletingTask } = useDeleteTask();
    const { mutate: addComment, isPending: isAddingComment } = useAddTaskComment();
    const { data: assignmentsData = [] } = useAssignments({ launchId: id });
    const assignments = Array.isArray(assignmentsData) ? assignmentsData : [];
    const { data: partnersData = [] } = usePartners();
    const partners = Array.isArray(partnersData) ? partnersData : [];
    const { mutate: createAssignment, isPending: isCreatingAssignment } = useCreateAssignment();

    // Socket.IO real-time updates
    useEffect(() => {
        if (!id) return;

        // Initialize socket connection
        const socket = initializeSocket();
        if (!socket) {
            console.warn("Socket.IO not initialized - user may not be authenticated");
            return;
        }

        // Join launch room
        joinLaunchRoom(id);

        // Setup task event listeners
        const cleanup = setupTaskListeners(id, queryClient);

        // Cleanup on unmount
        return () => {
            cleanup();
            leaveLaunchRoom(id);
        };
    }, [id, queryClient]);

    const handleDelete = () => {
        if (window.confirm('Are you sure you want to delete this launch?')) {
            deleteLaunch(id, {
                onSuccess: () => {
                    navigate('/launches');
                },
            });
        }
    };

    const handleEditLaunch = () => {
        setEditLaunchData({
            title: launch.title || '',
            description: launch.description || '',
            status: launch.status || 'draft',
            targetDate: launch.targetDate ? new Date(launch.targetDate).toISOString().split('T')[0] : '',
            budget: {
                amount: launch.budget?.amount || '',
                currency: launch.budget?.currency || 'NGN',
            },
        });
        setShowEditLaunch(true);
    };

    const handleSaveLaunch = (e) => {
        e.preventDefault();
        updateLaunch(
            {
                launchId: id,
                data: {
                    title: editLaunchData.title,
                    description: editLaunchData.description,
                    status: editLaunchData.status,
                    targetDate: editLaunchData.targetDate || undefined,
                    budget: editLaunchData.budget.amount
                        ? {
                            amount: parseFloat(editLaunchData.budget.amount),
                            currency: editLaunchData.budget.currency,
                        }
                        : undefined,
                },
            },
            {
                onSuccess: () => {
                    success('Launch updated successfully', 'Success');
                    setShowEditLaunch(false);
                },
                onError: (error) => {
                    showError(error.response?.data?.message || 'Failed to update launch', 'Error');
                },
            }
        );
    };

    const handleEditTask = (task) => {
        setEditingTask({
            _id: task._id,
            title: task.title || '',
            description: task.description || '',
            status: task.status || 'todo',
            dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
            priority: task.priority || 'medium',
        });
    };

    const handleSaveTask = (e) => {
        e.preventDefault();
        if (!editingTask.title.trim()) {
            showError('Please enter a task title', 'Validation Error');
            return;
        }

        updateTask(
            {
                launchId: id,
                taskId: editingTask._id,
                data: {
                    title: editingTask.title,
                    description: editingTask.description,
                    status: editingTask.status,
                    dueDate: editingTask.dueDate || undefined,
                    priority: editingTask.priority,
                },
            },
            {
                onSuccess: () => {
                    success('Task updated successfully', 'Success');
                    setEditingTask(null);
                    refetchTasks();
                },
                onError: (error) => {
                    showError(error.response?.data?.message || 'Failed to update task', 'Error');
                },
            }
        );
    };

    const handleAssignPartner = (e) => {
        e.preventDefault();
        if (!assignmentData.partnerId) {
            showError('Please select a partner', 'Validation Error');
            return;
        }
        if (!assignmentData.budget.amount) {
            showError('Please enter a budget amount', 'Validation Error');
            return;
        }

        createAssignment(
            {
                partnerId: assignmentData.partnerId,
                launchId: id,
                service: assignmentData.service,
                budget: {
                    amount: parseFloat(assignmentData.budget.amount),
                    currency: assignmentData.budget.currency,
                },
                deliverables: assignmentData.deliverables.filter(d => d.trim()),
                timeline: assignmentData.timeline.startDate
                    ? {
                        startDate: assignmentData.timeline.startDate,
                        endDate: assignmentData.timeline.endDate || undefined,
                    }
                    : undefined,
            },
            {
                onSuccess: () => {
                    setShowAssignPartner(false);
                    setAssignmentData({
                        partnerId: '',
                        service: 'design',
                        budget: { amount: '', currency: 'NGN' },
                        deliverables: [],
                        timeline: { startDate: '', endDate: '' },
                    });
                    success('Partner assigned successfully!', 'Success');
                },
                onError: (error) => {
                    showError(error.response?.data?.message || 'Failed to assign partner', 'Error');
                },
            }
        );
    };

    const handleAddDeliverable = () => {
        setAssignmentData(prev => ({
            ...prev,
            deliverables: [...prev.deliverables, ''],
        }));
    };

    const handleUpdateDeliverable = (index, value) => {
        setAssignmentData(prev => ({
            ...prev,
            deliverables: prev.deliverables.map((d, i) => (i === index ? value : d)),
        }));
    };

    const handleRemoveDeliverable = (index) => {
        setAssignmentData(prev => ({
            ...prev,
            deliverables: prev.deliverables.filter((_, i) => i !== index),
        }));
    };

    const handleDeleteTask = (taskId) => {
        if (window.confirm('Are you sure you want to delete this task?')) {
            deleteTask(
                { launchId: id, taskId },
                {
                    onSuccess: () => {
                        success('Task deleted successfully', 'Success');
                        refetchTasks();
                    },
                    onError: (error) => {
                        showError(error.response?.data?.message || 'Failed to delete task', 'Error');
                    },
                }
            );
        }
    };

    const handleAddComment = (e, taskId) => {
        e.preventDefault();
        const commentText = taskComment[taskId];
        if (!commentText || !commentText.trim()) {
            showError('Please enter a comment', 'Validation Error');
            return;
        }

        addComment(
            {
                taskId,
                text: commentText.trim(),
            },
            {
                onSuccess: () => {
                    setTaskComment({ ...taskComment, [taskId]: '' });
                    setShowCommentForm(null);
                    refetchTasks();
                },
                onError: (error) => {
                    showError(error.response?.data?.message || 'Failed to add comment', 'Error');
                },
            }
        );
    };

    const handleAddTask = (e) => {
        e.preventDefault();
        if (!newTask.title.trim()) {
            showError('Please enter a task title', 'Validation Error');
            return;
        }

        createTask(
            {
                launchId: id,
                taskData: {
                    title: newTask.title,
                    description: newTask.description,
                    dueDate: newTask.dueDate || undefined,
                    priority: newTask.priority,
                },
            },
            {
                onSuccess: () => {
                    setNewTask({ title: '', description: '', dueDate: '', priority: 'medium' });
                    setShowAddTask(false);
                    refetchTasks();
                },
                onError: (error) => {
                    showError(error.response?.data?.message || 'Failed to create task', 'Error');
                },
            }
        );
    };

    // Helper functions
    const getTaskStatusColor = (status) => {
        switch (status) {
            case 'done': return 'bg-green-100 text-green-800';
            case 'in-progress': return 'bg-yellow-100 text-yellow-800';
            case 'review': return 'bg-green-100 text-green-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getTaskStatusIcon = (status) => {
        switch (status) {
            case 'done': return '✅';
            case 'in-progress': return '⏳';
            case 'review': return '👀';
            default: return '⭕';
        }
    };

    const formatBudget = (launch) => {
        if (launch?.budget?.amount) {
            return `${launch.budget.currency || 'NGN'} ${launch.budget.amount.toLocaleString()}`;
        }
        return 'Not set';
    };

    const calculateProgress = () => {
        if (!tasks || tasks.length === 0) return 0;
        const completedTasks = tasks.filter(t => t.status === 'done' || t.status === 'completed').length;
        const progress = Math.round((completedTasks / tasks.length) * 100);
        return isNaN(progress) ? 0 : Math.min(Math.max(progress, 0), 100);
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-green-100 flex items-center justify-center">
                <p className="text-gray-600">Loading launch details...</p>
            </div>
        );
    }

    if (error || !launch) {
        const errorMessage = error?.message || 'Launch not found';
        const errorData = error?.response?.data;
        const isInvalidId = errorMessage.includes('Invalid') ||
            errorMessage.includes('ID format') ||
            (errorData?.errors && errorData.errors.some(e => e.field === 'id' && e.message.includes('Invalid')));

        return (
            <div className="min-h-screen bg-green-100 py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                        <p className="text-red-700 mb-4">
                            {isInvalidId
                                ? 'Invalid launch ID. Please check the URL and try again.'
                                : `Failed to load launch details: ${errorMessage}`
                            }
                        </p>
                        {errorData?.errors && errorData.errors.length > 0 && (
                            <div className="mb-4 text-sm text-red-600">
                                {errorData.errors.map((err, idx) => (
                                    <p key={idx}>{err.field}: {err.message}</p>
                                ))}
                            </div>
                        )}
                        <Link to="/launches" className="btn-primary">
                            Back to Launches
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const progress = calculateProgress();

    return (
        <div className="min-h-screen bg-green-100 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Back button */}
                <Link to="/launches" className="text-primary-600 hover:text-primary-700 font-medium mb-6 inline-block">
                    ← Back to Launches
                </Link>

                {/* Header */}
                <div className="mb-8">
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                            <h1 className="text-4xl font-bold text-gray-900">{launch.title}</h1>
                            <p className="text-gray-600 mt-2">{launch.description}</p>
                        </div>
                        <div className="flex gap-2">
                            <span className={`badge text-lg px-4 py-2 capitalize ${launch.status === 'active' ? 'bg-green-100 text-green-800' :
                                launch.status === 'planning' ? 'bg-yellow-100 text-yellow-800' :
                                    launch.status === 'completed' ? 'bg-purple-100 text-purple-800' :
                                        'bg-gray-100 text-gray-800'
                                }`}>
                                {launch.status}
                            </span>
                            <button
                                onClick={handleEditLaunch}
                                className="btn-outline flex items-center gap-2"
                            >
                                <Edit2 size={18} />
                                Edit
                            </button>
                            <button
                                onClick={handleDelete}
                                disabled={isDeleting}
                                className="btn-outline text-red-600 border-red-600 hover:bg-red-50 disabled:opacity-50"
                            >
                                {isDeleting ? 'Deleting...' : 'Delete'}
                            </button>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                        <div
                            className="bg-primary-600 h-3 rounded-full transition-all"
                            style={{ width: `${Math.min(Math.max(progress || 0, 0), 100)}%` }}
                        ></div>
                    </div>
                    <p className="text-sm font-medium text-gray-700">{Math.min(Math.max(progress || 0, 0), 100)}% Complete</p>
                </div>

                {/* Edit Launch Modal */}
                {showEditLaunch && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                            <div className="flex justify-between items-center p-6 border-b border-gray-200">
                                <h2 className="text-2xl font-bold text-gray-900">Edit Launch</h2>
                                <button
                                    onClick={() => setShowEditLaunch(false)}
                                    className="text-gray-500 hover:text-gray-700"
                                >
                                    <X size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleSaveLaunch} className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Title
                                    </label>
                                    <input
                                        type="text"
                                        value={editLaunchData.title}
                                        onChange={(e) => setEditLaunchData({ ...editLaunchData, title: e.target.value })}
                                        className="input-field w-full"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Description
                                    </label>
                                    <textarea
                                        value={editLaunchData.description}
                                        onChange={(e) => setEditLaunchData({ ...editLaunchData, description: e.target.value })}
                                        className="input-field w-full h-32"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Status
                                        </label>
                                        <select
                                            value={editLaunchData.status}
                                            onChange={(e) => setEditLaunchData({ ...editLaunchData, status: e.target.value })}
                                            className="input-field w-full"
                                        >
                                            <option value="draft">Draft</option>
                                            <option value="planning">Planning</option>
                                            <option value="active">Active</option>
                                            <option value="completed">Completed</option>
                                            <option value="cancelled">Cancelled</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Target Date
                                        </label>
                                        <input
                                            type="date"
                                            value={editLaunchData.targetDate}
                                            onChange={(e) => setEditLaunchData({ ...editLaunchData, targetDate: e.target.value })}
                                            className="input-field w-full"
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Budget Amount
                                        </label>
                                        <input
                                            type="number"
                                            value={editLaunchData.budget.amount}
                                            onChange={(e) => setEditLaunchData({
                                                ...editLaunchData,
                                                budget: { ...editLaunchData.budget, amount: e.target.value }
                                            })}
                                            className="input-field w-full"
                                            placeholder="0"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Currency
                                        </label>
                                        <select
                                            value={editLaunchData.budget.currency}
                                            onChange={(e) => setEditLaunchData({
                                                ...editLaunchData,
                                                budget: { ...editLaunchData.budget, currency: e.target.value }
                                            })}
                                            className="input-field w-full"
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
                                <div className="flex gap-2 pt-4">
                                    <button
                                        type="submit"
                                        disabled={isUpdatingLaunch}
                                        className="btn-primary"
                                    >
                                        {isUpdatingLaunch ? 'Saving...' : 'Save Changes'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowEditLaunch(false)}
                                        className="btn-secondary"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Key Info */}
                <div className="grid md:grid-cols-4 gap-4 mb-8">
                    <div className="card">
                        <p className="text-gray-500 text-sm">Target Date</p>
                        <p className="font-bold text-gray-900 text-lg">
                            {launch.targetDate ? new Date(launch.targetDate).toLocaleDateString() : 'Not set'}
                        </p>
                    </div>
                    <div className="card">
                        <p className="text-gray-500 text-sm">Product Type</p>
                        <p className="font-bold text-gray-900 text-lg capitalize">{launch.productType?.replace('-', ' ') || 'N/A'}</p>
                    </div>
                    <div className="card">
                        <p className="text-gray-500 text-sm">Budget</p>
                        <p className="font-bold text-gray-900 text-lg">{formatBudget(launch)}</p>
                    </div>
                    <div className="card">
                        <p className="text-gray-500 text-sm">Tasks</p>
                        <p className="font-bold text-gray-900 text-lg">{tasks.length} total</p>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="mb-8">
                    <div className="flex flex-wrap gap-3">
                        <Link
                            to={`/launches/${id}/drafts`}
                            className="btn-primary flex items-center gap-2"
                        >
                            <span>📝</span>
                            Manage Content Drafts
                        </Link>
                        <Link
                            to={`/launches/${id}/launch-page`}
                            className="btn-outline flex items-center gap-2"
                        >
                            <span>🌐</span>
                            Launch Page
                        </Link>
                    </div>
                </div>

                {/* Main Content */}
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Tasks Section */}
                    <div className="lg:col-span-2">
                        {/* Tasks */}
                        <div className="card mb-8">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold text-gray-900">Tasks</h2>
                                <button
                                    onClick={() => setShowAddTask(!showAddTask)}
                                    className="btn-primary text-sm"
                                >
                                    + Add Task
                                </button>
                            </div>

                            {showAddTask && (
                                <form onSubmit={handleAddTask} className="mb-6 p-4 bg-green-50 rounded-lg border border-gray-200">
                                    <input
                                        type="text"
                                        placeholder="Task title..."
                                        value={newTask.title}
                                        onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                                        className="input-field w-full mb-2"
                                        required
                                    />
                                    <textarea
                                        placeholder="Task description (optional)"
                                        value={newTask.description}
                                        onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                                        className="input-field w-full mb-2 h-20 resize-none"
                                    />
                                    <div className="grid grid-cols-2 gap-2 mb-2">
                                        <input
                                            type="date"
                                            value={newTask.dueDate}
                                            onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                                            className="input-field w-full"
                                        />
                                        <select
                                            value={newTask.priority}
                                            onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                                            className="input-field w-full"
                                        >
                                            <option value="low">Low Priority</option>
                                            <option value="medium">Medium Priority</option>
                                            <option value="high">High Priority</option>
                                        </select>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            type="submit"
                                            disabled={isCreatingTask}
                                            className="btn-primary text-sm"
                                        >
                                            {isCreatingTask ? 'Adding...' : 'Add Task'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowAddTask(false);
                                                setNewTask({ title: '', description: '', dueDate: '', priority: 'medium' });
                                            }}
                                            className="btn-outline text-sm"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            )}

                            {tasks.length > 0 ? (
                                <>
                                    <div className="space-y-3">
                                        {tasks.map((task) => (
                                            <div key={task._id || task.id}>
                                                {editingTask?._id === task._id ? (
                                                    <form onSubmit={handleSaveTask} className="p-4 bg-green-50 rounded-lg border-2 border-primary-200">
                                                        <input
                                                            type="text"
                                                            value={editingTask.title}
                                                            onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                                                            className="input-field w-full mb-2"
                                                            required
                                                        />
                                                        <textarea
                                                            value={editingTask.description}
                                                            onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })}
                                                            className="input-field w-full mb-2 h-20"
                                                            placeholder="Description"
                                                        />
                                                        <div className="grid grid-cols-3 gap-2 mb-2">
                                                            <select
                                                                value={editingTask.status}
                                                                onChange={(e) => setEditingTask({ ...editingTask, status: e.target.value })}
                                                                className="input-field"
                                                            >
                                                                <option value="todo">Todo</option>
                                                                <option value="in-progress">In Progress</option>
                                                                <option value="review">Review</option>
                                                                <option value="done">Done</option>
                                                            </select>
                                                            <input
                                                                type="date"
                                                                value={editingTask.dueDate}
                                                                onChange={(e) => setEditingTask({ ...editingTask, dueDate: e.target.value })}
                                                                className="input-field"
                                                            />
                                                            <select
                                                                value={editingTask.priority}
                                                                onChange={(e) => setEditingTask({ ...editingTask, priority: e.target.value })}
                                                                className="input-field"
                                                            >
                                                                <option value="low">Low</option>
                                                                <option value="medium">Medium</option>
                                                                <option value="high">High</option>
                                                            </select>
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <button type="submit" disabled={isUpdatingTask} className="btn-primary text-sm">
                                                                {isUpdatingTask ? 'Saving...' : 'Save'}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => setEditingTask(null)}
                                                                className="btn-secondary text-sm"
                                                            >
                                                                Cancel
                                                            </button>
                                                        </div>
                                                    </form>
                                                ) : (
                                                    <div className="p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
                                                        <div className="flex items-start gap-4">
                                                            <span className="text-xl">{getTaskStatusIcon(task.status)}</span>
                                                            <div className="flex-1">
                                                                <h4 className={`font-semibold ${task.status === 'done' || task.status === 'completed' ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                                                                    {task.title}
                                                                </h4>
                                                                <p className="text-sm text-gray-600 mt-1">
                                                                    {task.dueDate && `Due: ${new Date(task.dueDate).toLocaleDateString()}`}
                                                                    {task.assignedTo && ` • Assigned to: ${task.assignedTo}`}
                                                                    {task.description && ` • ${task.description}`}
                                                                </p>
                                                                {/* Comments Display */}
                                                                {task.comments && task.comments.length > 0 && (
                                                                    <div className="mt-3 pt-3 border-t border-gray-200">
                                                                        <p className="text-xs font-medium text-gray-700 mb-2">Comments:</p>
                                                                        <div className="space-y-2">
                                                                            {task.comments.map((comment, idx) => (
                                                                                <div key={idx} className="text-xs bg-white p-2 rounded border border-gray-200">
                                                                                    <p className="text-gray-700">{comment.text}</p>
                                                                                    <p className="text-gray-500 mt-1">
                                                                                        {comment.createdAt ? new Date(comment.createdAt).toLocaleString() : ''}
                                                                                    </p>
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    </div>
                                                                )}
                                                                {/* Comment Form */}
                                                                {showCommentForm === task._id && (
                                                                    <form
                                                                        onSubmit={(e) => handleAddComment(e, task._id)}
                                                                        className="mt-3 pt-3 border-t border-gray-200"
                                                                    >
                                                                        <textarea
                                                                            value={taskComment[task._id] || ''}
                                                                            onChange={(e) => setTaskComment({ ...taskComment, [task._id]: e.target.value })}
                                                                            className="input-field w-full h-20 text-sm mb-2"
                                                                            placeholder="Add a comment..."
                                                                            required
                                                                        />
                                                                        <div className="flex gap-2">
                                                                            <button
                                                                                type="submit"
                                                                                disabled={isAddingComment}
                                                                                className="btn-primary text-sm"
                                                                            >
                                                                                {isAddingComment ? 'Adding...' : 'Add Comment'}
                                                                            </button>
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => {
                                                                                    setShowCommentForm(null);
                                                                                    setTaskComment({ ...taskComment, [task._id]: '' });
                                                                                }}
                                                                                className="btn-secondary text-sm"
                                                                            >
                                                                                Cancel
                                                                            </button>
                                                                        </div>
                                                                    </form>
                                                                )}
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <button
                                                                    onClick={() => handleEditTask(task)}
                                                                    className="p-1 text-gray-600 hover:text-primary-600"
                                                                    title="Edit task"
                                                                >
                                                                    <Edit2 size={16} />
                                                                </button>
                                                                <button
                                                                    onClick={() => setShowCommentForm(showCommentForm === task._id ? null : task._id)}
                                                                    className="p-1 text-gray-600 hover:text-primary-600"
                                                                    title="Add comment"
                                                                >
                                                                    <MessageSquare size={16} />
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDeleteTask(task._id)}
                                                                    disabled={isDeletingTask}
                                                                    className="p-1 text-red-600 hover:text-red-700"
                                                                    title="Delete task"
                                                                >
                                                                    <Trash2 size={16} />
                                                                </button>
                                                                <span className={`badge text-xs whitespace-nowrap ${getTaskStatusColor(task.status)}`}>
                                                                    {task.status?.replace('-', ' ') || 'pending'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>

                                    {/* Task Summary */}
                                    <div className="mt-6 p-4 bg-green-100 rounded-lg border border-green-300">
                                        <div className="grid grid-cols-3 gap-4 text-center">
                                            <div>
                                                <p className="text-sm text-green-600 font-semibold">Completed</p>
                                                <p className="text-2xl font-bold text-green-900">{tasks.filter(t => t.status === 'done' || t.status === 'completed').length}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-yellow-600 font-semibold">In Progress</p>
                                                <p className="text-2xl font-bold text-yellow-900">{tasks.filter(t => t.status === 'in-progress').length}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-600 font-semibold">Pending</p>
                                                <p className="text-2xl font-bold text-gray-900">{tasks.filter(t => !t.status || t.status === 'pending' || t.status === 'not-started').length}</p>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="text-center py-8 text-gray-600">
                                    <p>No tasks yet. Add your first task to get started!</p>
                                </div>
                            )}
                        </div>

                        {/* Launch Plan */}
                        {launch.plan && launch.plan.timeline && launch.plan.timeline.length > 0 && (
                            <div className="card">
                                <h2 className="text-2xl font-bold text-gray-900 mb-6">Launch Plan Timeline</h2>
                                <div className="relative">
                                    {/* Timeline line */}
                                    <div className="absolute left-4 top-0 bottom-0 w-1 bg-primary-300"></div>

                                    {/* Timeline events */}
                                    <div className="space-y-6">
                                        {launch.plan.timeline.map((phase, idx) => (
                                            <div key={idx} className="relative pl-16">
                                                {/* Timeline dot */}
                                                <div className="absolute left-0 w-9 h-9 bg-white border-4 border-primary-600 rounded-full flex items-center justify-center text-lg">
                                                    {idx + 1}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-900">{phase.phase}</p>
                                                    {phase.startDate && phase.endDate && (
                                                        <p className="text-sm text-gray-600">
                                                            {new Date(phase.startDate).toLocaleDateString()} - {new Date(phase.endDate).toLocaleDateString()}
                                                        </p>
                                                    )}
                                                    {phase.tasks && phase.tasks.length > 0 && (
                                                        <p className="text-xs text-gray-500 mt-1">{phase.tasks.length} tasks</p>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div>
                        {/* Launch Info */}
                        <div className="card mb-8">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Launch Information</h3>
                            <div className="space-y-3 text-sm">
                                <div>
                                    <p className="text-gray-500">Product Type</p>
                                    <p className="font-semibold text-gray-900 capitalize">{launch.productType?.replace('-', ' ') || 'N/A'}</p>
                                </div>
                                {launch.markets && launch.markets.length > 0 && (
                                    <div>
                                        <p className="text-gray-500">Target Markets</p>
                                        <p className="font-semibold text-gray-900">{launch.markets.join(', ')}</p>
                                    </div>
                                )}
                                {launch.websiteUrl && (
                                    <div>
                                        <p className="text-gray-500">Website</p>
                                        <a href={launch.websiteUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary-600 hover:underline">
                                            {launch.websiteUrl}
                                        </a>
                                    </div>
                                )}
                                {launch.tags && launch.tags.length > 0 && (
                                    <div>
                                        <p className="text-gray-500 mb-2">Tags</p>
                                        <div className="flex flex-wrap gap-2">
                                            {launch.tags.map((tag, idx) => (
                                                <span key={idx} className="badge text-xs bg-gray-100 text-gray-700">
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Partner Assignments */}
                        <div className="card mb-8">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold text-gray-900">Assigned Partners</h3>
                                <button
                                    onClick={() => setShowAssignPartner(true)}
                                    className="btn-primary text-sm flex items-center gap-1"
                                >
                                    <UserPlus size={16} />
                                    Assign
                                </button>
                            </div>
                            {assignments.length > 0 ? (
                                <div className="space-y-2">
                                    {assignments.map((assignment) => {
                                        const partner = partners.find(p => p._id === assignment.partnerId);
                                        return (
                                            <div key={assignment._id} className="p-3 bg-green-50 rounded-lg">
                                                <p className="font-medium text-gray-900 text-sm">
                                                    {partner?.userId?.name || 'Unknown Partner'}
                                                </p>
                                                <p className="text-xs text-gray-600 capitalize">{assignment.service}</p>
                                                <span className={`badge text-xs mt-1 ${assignment.status === 'completed' ? 'bg-green-100 text-green-800' :
                                                    assignment.status === 'in-progress' ? 'bg-primary-100 text-primary-800' :
                                                        'bg-yellow-100 text-yellow-800'
                                                    }`}>
                                                    {assignment.status}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <p className="text-sm text-gray-500">No partners assigned yet</p>
                            )}
                        </div>

                        {/* Quick Actions */}
                        <div className="card">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
                            <div className="space-y-2">
                                <Link to={`/launches/${id}/analytics`} className="block w-full btn-outline text-sm text-center">
                                    View Analytics
                                </Link>
                                <Link to="/assignments" className="block w-full btn-outline text-sm text-center">
                                    View All Assignments
                                </Link>
                                <Link to="/partners" className="block w-full btn-outline text-sm text-center">
                                    Find Partners
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Assign Partner Modal */}
                {showAssignPartner && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                            <div className="flex justify-between items-center p-6 border-b border-gray-200">
                                <h2 className="text-2xl font-bold text-gray-900">Assign Partner</h2>
                                <button
                                    onClick={() => {
                                        setShowAssignPartner(false);
                                        setAssignmentData({
                                            partnerId: '',
                                            service: 'design',
                                            budget: { amount: '', currency: 'NGN' },
                                            deliverables: [],
                                            timeline: { startDate: '', endDate: '' },
                                        });
                                    }}
                                    className="text-gray-500 hover:text-gray-700"
                                >
                                    <X size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleAssignPartner} className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Partner *
                                    </label>
                                    <select
                                        value={assignmentData.partnerId}
                                        onChange={(e) => setAssignmentData({ ...assignmentData, partnerId: e.target.value })}
                                        className="input-field w-full"
                                        required
                                    >
                                        <option value="">Select a partner</option>
                                        {partners.map((partner) => (
                                            <option key={partner._id} value={partner._id}>
                                                {partner.userId?.name || 'Unknown'} - {partner.services?.join(', ') || ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Service *
                                    </label>
                                    <select
                                        value={assignmentData.service}
                                        onChange={(e) => setAssignmentData({ ...assignmentData, service: e.target.value })}
                                        className="input-field w-full"
                                        required
                                    >
                                        <option value="design">Design</option>
                                        <option value="marketing">Marketing</option>
                                        <option value="development">Development</option>
                                        <option value="content">Content</option>
                                        <option value="consulting">Consulting</option>
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Budget Amount *
                                        </label>
                                        <input
                                            type="number"
                                            value={assignmentData.budget.amount}
                                            onChange={(e) => setAssignmentData({
                                                ...assignmentData,
                                                budget: { ...assignmentData.budget, amount: e.target.value }
                                            })}
                                            className="input-field w-full"
                                            placeholder="0"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Currency *
                                        </label>
                                        <select
                                            value={assignmentData.budget.currency}
                                            onChange={(e) => setAssignmentData({
                                                ...assignmentData,
                                                budget: { ...assignmentData.budget, currency: e.target.value }
                                            })}
                                            className="input-field w-full"
                                            required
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
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Deliverables
                                    </label>
                                    <div className="space-y-2">
                                        {assignmentData.deliverables.map((deliverable, index) => (
                                            <div key={index} className="flex gap-2">
                                                <input
                                                    type="text"
                                                    value={deliverable}
                                                    onChange={(e) => handleUpdateDeliverable(index, e.target.value)}
                                                    className="input-field flex-1"
                                                    placeholder="Deliverable item"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveDeliverable(index)}
                                                    className="btn-outline text-red-600 border-red-600 hover:bg-red-50"
                                                >
                                                    <X size={18} />
                                                </button>
                                            </div>
                                        ))}
                                        <button
                                            type="button"
                                            onClick={handleAddDeliverable}
                                            className="btn-outline text-sm w-full"
                                        >
                                            + Add Deliverable
                                        </button>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Start Date
                                        </label>
                                        <input
                                            type="date"
                                            value={assignmentData.timeline.startDate}
                                            onChange={(e) => setAssignmentData({
                                                ...assignmentData,
                                                timeline: { ...assignmentData.timeline, startDate: e.target.value }
                                            })}
                                            className="input-field w-full"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            End Date
                                        </label>
                                        <input
                                            type="date"
                                            value={assignmentData.timeline.endDate}
                                            onChange={(e) => setAssignmentData({
                                                ...assignmentData,
                                                timeline: { ...assignmentData.timeline, endDate: e.target.value }
                                            })}
                                            className="input-field w-full"
                                        />
                                    </div>
                                </div>
                                <div className="flex gap-2 pt-4">
                                    <button
                                        type="submit"
                                        disabled={isCreatingAssignment}
                                        className="btn-primary flex-1"
                                    >
                                        {isCreatingAssignment ? 'Assigning...' : 'Assign Partner'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowAssignPartner(false);
                                            setAssignmentData({
                                                partnerId: '',
                                                service: 'design',
                                                budget: { amount: '', currency: 'NGN' },
                                                deliverables: [],
                                                timeline: { startDate: '', endDate: '' },
                                            });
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
