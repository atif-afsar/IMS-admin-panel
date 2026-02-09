import React, { useState } from 'react';
import { uploadFile, validateFileType, validateFileSize, generateUniqueFilename } from '../firebase/storage';

const MultipleFileUpload = ({ onUploadComplete, folder = 'gallery', maxSizeMB = 5, maxFiles = 10 }) => {
  const [uploading, setUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState({});
  const [error, setError] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState([]);

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length === 0) return;

    setError('');

    // Validate number of files
    if (files.length > maxFiles) {
      setError(`Maximum ${maxFiles} files allowed at once`);
      return;
    }

    // Validate each file
    const validFiles = [];
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];

    for (const file of files) {
      // Validate file type
      if (!validateFileType(file, allowedTypes)) {
        setError(`${file.name}: Invalid file type. Only images (JPG, PNG, WEBP) are allowed.`);
        continue;
      }

      // Validate file size
      if (!validateFileSize(file, maxSizeMB)) {
        setError(`${file.name}: File size exceeds ${maxSizeMB}MB limit.`);
        continue;
      }

      validFiles.push(file);
    }

    if (validFiles.length > 0) {
      setSelectedFiles(validFiles);
    }
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      setError('Please select files first');
      return;
    }

    try {
      setUploading(true);
      setError('');
      setUploadProgress({});
      setUploadedFiles([]);

      const uploadPromises = selectedFiles.map(async (file, index) => {
        try {
          // Generate unique filename
          const uniqueFilename = generateUniqueFilename(file.name);
          const filePath = `${folder}/${uniqueFilename}`;

          // Upload file with progress tracking
          const result = await uploadFile(filePath, file, (progress) => {
            setUploadProgress(prev => ({
              ...prev,
              [index]: progress
            }));
          });

          return result;
        } catch (error) {
          console.error(`Error uploading ${file.name}:`, error);
          throw error;
        }
      });

      const results = await Promise.all(uploadPromises);
      
      console.log('All files uploaded:', results);
      setUploadedFiles(results);

      // Call callback with all upload results
      if (onUploadComplete) {
        onUploadComplete(results);
      }

      // Reset state
      setSelectedFiles([]);
      setUploadProgress({});
      
      // Reset file input
      const fileInput = document.getElementById('multiple-file-upload');
      if (fileInput) fileInput.value = '';

    } catch (error) {
      console.error('Upload error:', error);
      setError(error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getOverallProgress = () => {
    if (Object.keys(uploadProgress).length === 0) return 0;
    const total = Object.values(uploadProgress).reduce((sum, val) => sum + val, 0);
    return Math.round(total / selectedFiles.length);
  };

  return (
    <div className="space-y-4">
      {/* File Input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Upload Images (Max {maxFiles} files, {maxSizeMB}MB each)
        </label>
        <div className="flex items-center space-x-3">
          <label className="flex-1 cursor-pointer">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-blue-500 transition duration-200">
              <div className="flex flex-col items-center justify-center space-y-2">
                <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-sm text-gray-600 text-center">
                  {selectedFiles.length > 0 
                    ? `${selectedFiles.length} file(s) selected` 
                    : 'Click to select images or drag and drop'}
                </span>
              </div>
            </div>
            <input
              id="multiple-file-upload"
              type="file"
              accept="image/jpeg,image/png,image/jpg,image/webp"
              onChange={handleFileSelect}
              className="hidden"
              disabled={uploading}
              multiple
            />
          </label>
          
          <button
            onClick={handleUpload}
            disabled={selectedFiles.length === 0 || uploading}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition duration-200 whitespace-nowrap"
          >
            {uploading ? 'Uploading...' : 'Upload All'}
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Accepted formats: JPG, PNG, WEBP (Max {maxSizeMB}MB per file)
        </p>
      </div>

      {/* Selected Files Preview */}
      {selectedFiles.length > 0 && !uploading && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {selectedFiles.map((file, index) => (
            <div key={index} className="relative group">
              <img
                src={URL.createObjectURL(file)}
                alt={file.name}
                className="w-full h-32 object-cover rounded-lg border-2 border-gray-200"
              />
              <button
                onClick={() => handleRemoveFile(index)}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <div className="mt-1 text-xs text-gray-600 truncate">{file.name}</div>
              <div className="text-xs text-gray-500">{formatFileSize(file.size)}</div>
            </div>
          ))}
        </div>
      )}

      {/* Overall Progress Bar */}
      {uploading && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Uploading {selectedFiles.length} file(s)...</span>
            <span>{getOverallProgress()}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-blue-600 h-3 rounded-full transition-all duration-300"
              style={{ width: `${getOverallProgress()}%` }}
            ></div>
          </div>
          
          {/* Individual file progress */}
          <div className="space-y-1 max-h-40 overflow-y-auto">
            {selectedFiles.map((file, index) => (
              <div key={index} className="flex items-center space-x-2 text-xs">
                <span className="flex-1 truncate text-gray-600">{file.name}</span>
                <span className="text-gray-500">{Math.round(uploadProgress[index] || 0)}%</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Success Message */}
      {uploadedFiles.length > 0 && !uploading && (
        <div className="bg-green-50 border-l-4 border-green-500 text-green-700 px-4 py-3 rounded">
          <p className="text-sm font-medium">✓ {uploadedFiles.length} file(s) uploaded successfully!</p>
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

export default MultipleFileUpload;
