import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCurrentUser, useUpdateProfile } from '../hooks/useQueries';
import { useToast } from '../contexts/ToastContext';
import { validateProfileForm } from '../utils/validation';
import { uploadFile, getImagePreview, validateImageFile } from '../utils/fileUpload';
import { ArrowLeft, Save, User, Mail, Building, Globe, MapPin, DollarSign, Upload, X } from 'lucide-react';

export default function ProfilePage() {
    const { data: user, isLoading } = useCurrentUser();
    const { mutate: updateProfile, isPending: isUpdating } = useUpdateProfile();
    const { success, error: showError } = useToast();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        company: '',
        bio: '',
        website: '',
        timezone: 'Africa/Lagos',
        currency: 'NGN',
    });

    const [formErrors, setFormErrors] = useState({});
    const [avatarPreview, setAvatarPreview] = useState(null);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || '',
                email: user.email || '',
                company: user.company || '',
                bio: user.bio || '',
                website: user.website || '',
                timezone: user.timezone || 'Africa/Lagos',
                currency: user.currency || 'NGN',
            });
            if (user.avatar) {
                setAvatarPreview(user.avatar);
            }
        }
    }, [user]);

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

        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleAvatarUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file
        const validation = validateImageFile(file);
        if (!validation.valid) {
            showError(validation.error, 'Upload Error');
            return;
        }

        try {
            setUploadingAvatar(true);
            setUploadProgress(0);

            // Show preview
            const preview = await getImagePreview(file);
            setAvatarPreview(preview);

            // Upload to server
            const avatarUrl = await uploadFile(
                file,
                `/users/${user._id}/avatar`,
                (progress) => setUploadProgress(progress)
            );

            // Update form data with new avatar URL
            setFormData(prev => ({ ...prev, avatar: avatarUrl }));
            success('Avatar uploaded successfully!', 'Success');
        } catch (error) {
            showError(error.message, 'Upload Error');
            setAvatarPreview(user?.avatar || null);
        } finally {
            setUploadingAvatar(false);
            setUploadProgress(0);
        }
    };

    const handleRemoveAvatar = () => {
        setAvatarPreview(null);
        setFormData(prev => ({ ...prev, avatar: null }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // Validate form
        const validation = validateProfileForm(formData);
        if (!validation.valid) {
            setFormErrors(validation.errors);
            showError('Please fix the errors in the form', 'Validation Error');
            return;
        }

        updateProfile(formData, {
            onSuccess: () => {
                success('Profile updated successfully!', 'Success');
            },
            onError: (error) => {
                showError(error.response?.data?.message || 'Failed to update profile', 'Error');
            },
        });
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-green-100 py-8">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center py-12">
                        <p className="text-gray-600">Loading profile...</p>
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
                    <Link to="/dashboard" className="text-primary-600 hover:text-primary-700 font-medium mb-4 inline-flex items-center gap-2">
                        <ArrowLeft size={18} />
                        Back to Dashboard
                    </Link>
                    <h1 className="text-3xl font-bold text-gray-900">Edit Profile</h1>
                    <p className="text-gray-600 mt-2">Update your personal information and preferences</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Avatar Upload */}
                    <div className="card">
                        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                            <User size={20} />
                            Profile Picture
                        </h2>
                        <div className="flex items-center gap-6">
                            <div className="relative">
                                {avatarPreview ? (
                                    <img
                                        src={avatarPreview}
                                        alt="Avatar"
                                        className="w-24 h-24 rounded-full object-cover border-2 border-gray-300"
                                    />
                                ) : (
                                    <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center border-2 border-gray-300">
                                        <User size={32} className="text-gray-400" />
                                    </div>
                                )}
                                {avatarPreview && (
                                    <button
                                        type="button"
                                        onClick={handleRemoveAvatar}
                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                                    >
                                        <X size={16} />
                                    </button>
                                )}
                            </div>
                            <div className="flex-1">
                                <label className="btn-secondary cursor-pointer inline-flex items-center gap-2">
                                    <Upload size={18} />
                                    {uploadingAvatar ? `Uploading... ${uploadProgress}%` : 'Upload Avatar'}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleAvatarUpload}
                                        className="hidden"
                                        disabled={uploadingAvatar}
                                    />
                                </label>
                                <p className="text-xs text-gray-500 mt-2">
                                    JPG, PNG or WebP. Max 5MB
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Basic Information */}
                    <div className="card">
                        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                            <User size={20} />
                            Basic Information
                        </h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className={`input-field w-full ${formErrors.name ? 'border-red-500 focus:ring-red-500' : ''}`}
                                    required
                                />
                                {formErrors.name && (
                                    <p className="text-red-600 text-sm mt-1">{formErrors.name}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                                    <Mail size={16} />
                                    Email
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="input-field w-full"
                                    required
                                    disabled
                                />
                                <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                                    <Building size={16} />
                                    Company
                                </label>
                                <input
                                    type="text"
                                    name="company"
                                    value={formData.company}
                                    onChange={handleChange}
                                    className="input-field w-full"
                                    placeholder="Your company name"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Bio
                                </label>
                                <textarea
                                    name="bio"
                                    value={formData.bio}
                                    onChange={handleChange}
                                    className="input-field w-full h-32"
                                    placeholder="Tell us about yourself..."
                                    maxLength={500}
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    {formData.bio.length}/500 characters
                                </p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                                    <Globe size={16} />
                                    Website
                                </label>
                                <input
                                    type="url"
                                    name="website"
                                    value={formData.website}
                                    onChange={handleChange}
                                    className={`input-field w-full ${formErrors.website ? 'border-red-500 focus:ring-red-500' : ''}`}
                                    placeholder="https://yourwebsite.com"
                                />
                                {formErrors.website ? (
                                    <p className="text-red-600 text-sm mt-1">{formErrors.website}</p>
                                ) : (
                                    <p className="text-xs text-gray-500 mt-1">Optional: Link to your website</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Preferences */}
                    <div className="card">
                        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                            <MapPin size={20} />
                            Preferences
                        </h2>
                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Timezone
                                </label>
                                <select
                                    name="timezone"
                                    value={formData.timezone}
                                    onChange={handleChange}
                                    className="input-field w-full"
                                >
                                    <option value="Africa/Lagos">Africa/Lagos (GMT+1)</option>
                                    <option value="Africa/Accra">Africa/Accra (GMT+0)</option>
                                    <option value="Africa/Nairobi">Africa/Nairobi (GMT+3)</option>
                                    <option value="UTC">UTC (GMT+0)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                                    <DollarSign size={16} />
                                    Currency
                                </label>
                                <select
                                    name="currency"
                                    value={formData.currency}
                                    onChange={handleChange}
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

                    {/* Submit Button */}
                    <div className="flex justify-end gap-3">
                        <Link to="/dashboard" className="btn-secondary">
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={isUpdating}
                            className="btn-primary flex items-center gap-2"
                        >
                            <Save size={18} />
                            {isUpdating ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

