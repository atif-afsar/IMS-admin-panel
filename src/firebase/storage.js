import { storage } from "./config";
import { 
  ref, 
  uploadBytesResumable, 
  getDownloadURL, 
  deleteObject,
  listAll 
} from "firebase/storage";

/**
 * Upload a file to Firebase Storage with progress tracking
 * @param {File} file - File to upload
 * @param {string} path - Storage path (e.g., 'notices/file.pdf')
 * @param {Function} onProgress - Callback for upload progress (0-100)
 * @returns {Promise<Object>} Object with downloadURL and metadata
 */
export const uploadFile = (file, path, onProgress = null) => {
  return new Promise((resolve, reject) => {
    try {
      // Validate file
      if (!file) {
        reject(new Error('No file provided'));
        return;
      }

      // Check if storage is initialized
      if (!storage) {
        reject(new Error('Firebase Storage is not initialized. Please enable Storage in Firebase Console.'));
        return;
      }

      console.log('Starting upload:', {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        path: path
      });

      // Create storage reference
      const storageRef = ref(storage, path);
      
      // Create upload task
      const uploadTask = uploadBytesResumable(storageRef, file);

      // Monitor upload progress
      uploadTask.on(
        'state_changed',
        (snapshot) => {
          // Calculate progress percentage
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          console.log(`Upload is ${progress.toFixed(2)}% done`);
          
          // Call progress callback if provided
          if (onProgress && typeof onProgress === 'function') {
            onProgress(progress);
          }

          // Log upload state
          switch (snapshot.state) {
            case 'paused':
              console.log('Upload is paused');
              break;
            case 'running':
              console.log('Upload is running');
              break;
            default:
              break;
          }
        },
        (error) => {
          // Handle upload errors
          console.error('Upload error:', error);
          console.error('Error code:', error.code);
          console.error('Error message:', error.message);
          
          let errorMessage = 'Upload failed: ';
          switch (error.code) {
            case 'storage/unauthorized':
              errorMessage += 'You do not have permission to upload files. Please check Firebase Storage rules.';
              break;
            case 'storage/canceled':
              errorMessage += 'Upload was canceled';
              break;
            case 'storage/unknown':
              errorMessage += 'Unknown error occurred. Please check if Firebase Storage is enabled.';
              break;
            default:
              errorMessage += error.message;
          }
          
          reject(new Error(errorMessage));
        },
        async () => {
          // Upload completed successfully
          try {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            
            const result = {
              downloadURL,
              fullPath: uploadTask.snapshot.ref.fullPath,
              name: uploadTask.snapshot.ref.name,
              size: uploadTask.snapshot.metadata.size,
              contentType: uploadTask.snapshot.metadata.contentType,
              timeCreated: uploadTask.snapshot.metadata.timeCreated,
            };
            
            console.log('✅ File uploaded successfully:', result);
            resolve(result);
          } catch (error) {
            console.error('Error getting download URL:', error);
            reject(error);
          }
        }
      );
    } catch (error) {
      console.error('Upload initialization error:', error);
      reject(error);
    }
  });
};

/**
 * Delete a file from Firebase Storage
 * @param {string} path - Full path to the file in storage
 * @returns {Promise<boolean>} True if successful
 */
export const deleteFile = async (path) => {
  try {
    if (!path) {
      throw new Error('No file path provided');
    }

    const fileRef = ref(storage, path);
    await deleteObject(fileRef);
    
    console.log('✅ File deleted successfully:', path);
    return true;
  } catch (error) {
    console.error('❌ Error deleting file:', error);
    
    if (error.code === 'storage/object-not-found') {
      console.warn('File does not exist:', path);
      return true; // Consider it successful if file doesn't exist
    }
    
    throw new Error(`Failed to delete file: ${error.message}`);
  }
};

/**
 * Get download URL for a file
 * @param {string} path - Full path to the file in storage
 * @returns {Promise<string>} Download URL
 */
export const getFileURL = async (path) => {
  try {
    if (!path) {
      throw new Error('No file path provided');
    }

    const fileRef = ref(storage, path);
    const url = await getDownloadURL(fileRef);
    
    return url;
  } catch (error) {
    console.error('❌ Error getting file URL:', error);
    throw new Error(`Failed to get file URL: ${error.message}`);
  }
};

/**
 * List all files in a directory
 * @param {string} path - Directory path
 * @returns {Promise<Array>} Array of file references
 */
export const listFiles = async (path) => {
  try {
    const listRef = ref(storage, path);
    const result = await listAll(listRef);
    
    const files = await Promise.all(
      result.items.map(async (itemRef) => {
        const url = await getDownloadURL(itemRef);
        return {
          name: itemRef.name,
          fullPath: itemRef.fullPath,
          downloadURL: url
        };
      })
    );
    
    console.log(`✅ Listed ${files.length} files from ${path}`);
    return files;
  } catch (error) {
    console.error('❌ Error listing files:', error);
    throw new Error(`Failed to list files: ${error.message}`);
  }
};

/**
 * Validate file type
 * @param {File} file - File to validate
 * @param {Array<string>} allowedTypes - Array of allowed MIME types
 * @returns {boolean} True if valid
 */
export const validateFileType = (file, allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg', 'image/webp']) => {
  if (!file) return false;
  return allowedTypes.includes(file.type);
};

/**
 * Validate file size
 * @param {File} file - File to validate
 * @param {number} maxSizeMB - Maximum size in MB
 * @returns {boolean} True if valid
 */
export const validateFileSize = (file, maxSizeMB = 10) => {
  if (!file) return false;
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  return file.size <= maxSizeBytes;
};

/**
 * Generate unique filename
 * @param {string} originalName - Original filename
 * @returns {string} Unique filename with timestamp
 */
export const generateUniqueFilename = (originalName) => {
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 8);
  const extension = originalName.split('.').pop();
  const nameWithoutExt = originalName.replace(`.${extension}`, '');
  const sanitizedName = nameWithoutExt.replace(/[^a-zA-Z0-9]/g, '_');
  
  return `${sanitizedName}_${timestamp}_${randomString}.${extension}`;
};

// Export all functions as default object
export default {
  uploadFile,
  deleteFile,
  getFileURL,
  listFiles,
  validateFileType,
  validateFileSize,
  generateUniqueFilename
};
