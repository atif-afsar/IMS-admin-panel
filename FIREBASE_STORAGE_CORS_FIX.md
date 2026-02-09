# Firebase Storage CORS Fix

## Problem
Network request to Firebase Storage is failing with status 0 due to CORS misconfiguration.

## Solution Options

### Option 1: Using Google Cloud Console (Easiest)

1. **Go to Google Cloud Console**: https://console.cloud.google.com/
2. **Select your project**: `ims-website-d3baf`
3. **Go to Cloud Storage**: Click on "Cloud Storage" → "Buckets"
4. **Find your bucket**: `ims-website-d3baf.firebasestorage.app`
5. **Click on the bucket name**
6. **Go to "Permissions" tab**
7. **Click "Add Principal"**
8. **Add**: `allUsers`
9. **Role**: `Storage Object Viewer`
10. **Click "Save"**

### Option 2: Using gsutil Command (Recommended)

1. **Install Google Cloud SDK**: https://cloud.google.com/sdk/docs/install

2. **Open terminal/command prompt**

3. **Login to Google Cloud**:
   ```bash
   gcloud auth login
   ```

4. **Set your project**:
   ```bash
   gcloud config set project ims-website-d3baf
   ```

5. **Apply CORS configuration**:
   ```bash
   gsutil cors set cors.json gs://ims-website-d3baf.firebasestorage.app
   ```

6. **Verify CORS configuration**:
   ```bash
   gsutil cors get gs://ims-website-d3baf.firebasestorage.app
   ```

### Option 3: Update Firebase Storage Rules (Quick Fix)

1. Go to Firebase Console: https://console.firebase.google.com/
2. Select project: `ims-website-d3baf`
3. Go to **Storage** → **Rules**
4. Replace with these rules:

```javascript
rules_version = '2';

service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      // Allow anyone to read
      allow read: if true;
      
      // Allow authenticated users to write
      allow write: if request.auth != null
                   && request.resource.size < 10 * 1024 * 1024  // Max 10MB
                   && (request.resource.contentType.matches('image/.*') 
                       || request.resource.contentType == 'application/pdf');
    }
  }
}
```

5. Click **Publish**

### Option 4: Check if Storage is Properly Enabled

1. Go to Firebase Console
2. Click **Storage** in sidebar
3. If you see "Get Started", click it and follow the setup
4. Choose **Start in test mode**
5. Select location (same as Firestore)
6. Click **Done**

## After Applying Fix

1. **Clear browser cache** (Ctrl+Shift+Delete)
2. **Restart dev server**:
   ```bash
   npm run dev
   ```
3. **Try uploading again**

## Verify Fix

Check browser console for:
- ✅ "Upload is running"
- ✅ "Upload is X% done"
- ✅ "File uploaded successfully"

## Common Issues

### Issue: "Storage bucket not found"
**Solution**: Make sure Storage is enabled in Firebase Console

### Issue: "Permission denied"
**Solution**: Update Storage rules to allow authenticated users

### Issue: "CORS error persists"
**Solution**: 
1. Clear browser cache completely
2. Try in incognito/private window
3. Restart dev server
4. Check if you're using the correct port (5173 or 5174)

## Test Mode Rules (For Development Only)

If you want to test quickly, use these permissive rules (NOT for production):

```javascript
rules_version = '2';

service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if true;  // WARNING: Anyone can read/write!
    }
  }
}
```

Remember to update to secure rules before going to production!
