import React, { useState } from 'react';
import { uploadFile, validateFileType, validateFileSize, generateUniqueFilename } from '../firebase/storage';

const FileUpload = ({ onUploadComplete, folder = 'uploads', acceptedTypes = '.pdf,.jpg,.jpeg,.png,.webp', maxSizeMB = 10 }) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setError('');
    setSelectedFile(file);

    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (!validateFileType(file, allowedTypes)) {
      setError('Invalid file type. Only PDF and images (JPG, PNG, WEBP) are allowed.');
      setSelectedFile(null);
      return;
    }

    // Validate file size
    if (!validateFileSize(file, maxSizeMB)) {
      setError(`File size exceeds ${maxSizeMB}MB limit.`);
      setSelectedFile(null);
      return;
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a file first');
      return;
    }

    try {
      setUploading(true);
      setError('');
      setProgress(0);

      // Generate unique filename
      const uniqueFilename = generateUniqueFilename(selectedFile.name);
      const filePath = `${folder}/${uniqueFilename}`;

      // Upload file with progress tracking
      const result = await uploadFile(selectedFile, filePath, (progressValue) => {
        setProgress(progressValue);
      });

      console.log('Upload complete:', result);

      // Call callback with upload result
      if (onUploadComplete) {
        onUploadComplete(result);
      }

      // Reset state
      setSelectedFile(null);
      setProgress(0);
      
      // Reset file input
      const fileInput = document.getElementById('file-upload');
      if (fileInput) fileInput.value = '';

    } catch (error) {
      console.error('Upload error:', error);
      setError(error.message);
    } finally {
      setUploading(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="space-y-4">
      {/* File Input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Upload File (PDF or Image)
        </label>
        <div className="flex items-center space-x-3">
          <label className="flex-1 cursor-pointer">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-blue-500 transition duration-200">
              <div className="flex items-center justify-center space-x-2">
                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <span className="text-sm text-gray-600">
                  {selectedFile ? selectedFile.name : 'Click to select file'}
                </span>
              </div>
              {selectedFile && (
                <div className="text-xs text-gray-500 text-center mt-2">
                  {formatFileSize(selectedFile.size)}
                </div>
              )}
            </div>
            <input
              id="file-upload"
              type="file"
              accept={acceptedTypes}
              onChange={handleFileSelect}
              className="hidden"
              disabled={uploading}
            />
          </label>
          
          <button
            onClick={handleUpload}
            disabled={!selectedFile || uploading}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition duration-200"
          >
            {uploading ? 'Uploading...' : 'Upload'}
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Accepted formats: PDF, JPG, PNG, WEBP (Max {maxSizeMB}MB)
        </p>
      </div>

      {/* Progress Bar */}
      {uploading && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Uploading...</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div
              className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded">
          <p className="text-sm">{error}</p>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
