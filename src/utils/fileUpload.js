import apiClient from "../services/apiClient";

/**
 * Upload file to Cloudinary via backend
 * @param {File} file - File to upload
 * @param {string} endpoint - API endpoint (e.g., '/users/:id/avatar')
 * @param {function} onProgress - Progress callback (progress: 0-100)
 * @returns {Promise<string>} - URL of uploaded file
 */
export const uploadFile = async (file, endpoint, onProgress) => {
  const formData = new FormData();
  formData.append("file", file);

  try {
    const response = await apiClient.post(endpoint, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress(percentCompleted);
        }
      },
    });

    return (
      response.data.data.url ||
      response.data.data.avatar ||
      response.data.data.imageUrl
    );
  } catch (error) {
    throw new Error(
      error.response?.data?.message ||
        "Failed to upload file. Please try again."
    );
  }
};

/**
 * Upload image with preview
 * @param {File} file - Image file
 * @returns {Promise<string>} - Data URL for preview
 */
export const getImagePreview = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Validate image file
 * @param {File} file - File to validate
 * @param {object} options - Validation options
 * @returns {object} - { valid: boolean, error?: string }
 */
export const validateImageFile = (file, options = {}) => {
  const {
    maxSize = 5 * 1024 * 1024, // 5MB default
    allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"],
  } = options;

  if (!file) {
    return { valid: false, error: "Please select a file" };
  }

  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `File type not allowed. Allowed types: ${allowedTypes.join(", ")}`,
    };
  }

  if (file.size > maxSize) {
    const maxSizeMB = (maxSize / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `File size must be less than ${maxSizeMB}MB`,
    };
  }

  return { valid: true };
};
