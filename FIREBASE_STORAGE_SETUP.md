# Firebase Storage Setup Guide

## Enable Firebase Storage

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **ims-website-d3baf**
3. Click **Storage** in the left sidebar
4. Click **Get Started**
5. Choose **Start in test mode** (for development)
6. Click **Next**
7. Select a location (same as your Firestore location, e.g., `asia-south1`)
8. Click **Done**

## Update Storage Rules (Important!)

After enabling Storage, update the security rules:

1. Go to **Storage** → **Rules** tab
2. Replace the rules with:

```javascript
rules_version = '2';

service firebase.storage {
  match /b/{bucket}/o {
    // Allow authenticated users to read and write
    match /{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null 
                   && request.resource.size < 10 * 1024 * 1024  // Max 10MB
                   && (request.resource.contentType.matches('image/.*') 
                       || request.resource.contentType == 'application/pdf');
    }
  }
}
```

3. Click **Publish**

## Features Implemented

✅ **File Upload Component**
- Drag & drop or click to select files
- Accepts PDF and images (JPG, PNG, WEBP)
- Max file size: 10MB
- Real-time upload progress bar
- File validation (type and size)

✅ **Storage Functions**
- `uploadFile()` - Upload with progress tracking
- `deleteFile()` - Delete files from storage
- `getFileURL()` - Get download URLs
- `listFiles()` - List files in a directory
- `validateFileType()` - Validate file types
- `validateFileSize()` - Validate file sizes
- `generateUniqueFilename()` - Generate unique filenames

✅ **Notices Integration**
- Upload attachments to notices
- Preview uploaded files (images show thumbnail, PDFs show icon)
- View/download attachments
- Remove attachments
- File URLs stored in Firestore

## Usage

1. Navigate to **Dashboard → Notices**
2. Click **Add Notice** or edit existing notice
3. Fill in title and content
4. Click on the file upload area or drag & drop a file
5. Click **Upload** button
6. Watch the progress bar
7. File will be attached to the notice
8. Submit the form

## File Storage Structure

Files are organized in Firebase Storage as:
```
notices/
  ├── filename_timestamp_random.pdf
  ├── filename_timestamp_random.jpg
  └── ...
```

## Security Notes

- Only authenticated users can upload/download files
- File size limited to 10MB
- Only PDF and image files allowed
- Unique filenames prevent conflicts
- Files are stored with metadata (size, type, timestamp)
