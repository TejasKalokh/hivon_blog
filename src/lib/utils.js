/**
 * Shared utility functions
 */

/**
 * Format a date string into a human-readable format.
 * @param {string} dateString - ISO date string
 * @returns {string} Formatted date like "Apr 21, 2026"
 */
export function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Format a date string with time.
 * @param {string} dateString - ISO date string
 * @returns {string} Formatted date like "Apr 21, 2026 at 5:30 PM"
 */
export function formatDateTime(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Truncate text to a maximum length, adding ellipsis if needed.
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum character length
 * @returns {string} Truncated text
 */
export function truncateText(text, maxLength = 150) {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength).trimEnd() + '...';
}

/**
 * Generate initials from a name (for avatar fallback).
 * @param {string} name - User's name
 * @returns {string} First two initials, e.g., "JD" for "John Doe"
 */
export function getInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
}

/**
 * Get role badge color class name.
 * @param {string} role - User role
 * @returns {string} CSS class name
 */
export function getRoleBadgeClass(role) {
  switch (role) {
    case 'admin':
      return 'badge-admin';
    case 'author':
      return 'badge-author';
    case 'viewer':
      return 'badge-viewer';
    default:
      return 'badge-viewer';
  }
}

/**
 * Validate image file before upload.
 * @param {File} file - The file to validate
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateImageFile(file) {
  const MAX_SIZE = 5 * 1024 * 1024; // 5MB
  const ALLOWED_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
  ];

  if (!file) {
    return { valid: false, error: 'No file selected' };
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Invalid file type. Allowed: JPEG, PNG, WebP, GIF',
    };
  }

  if (file.size > MAX_SIZE) {
    return {
      valid: false,
      error: 'File too large. Maximum size is 5MB',
    };
  }

  return { valid: true };
}
