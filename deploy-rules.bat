@echo off
echo ========================================
echo  Deploying Firestore Security Rules
echo ========================================
echo.

REM Check if Firebase CLI is installed
firebase --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Firebase CLI is not installed!
    echo.
    echo Please install it first:
    echo   npm install -g firebase-tools
    echo.
    echo Or deploy manually via Firebase Console:
    echo   1. Go to https://console.firebase.google.com/
    echo   2. Select your project
    echo   3. Go to Firestore Database ^> Rules
    echo   4. Copy content from firestore.rules
    echo   5. Paste and click Publish
    echo.
    pause
    exit /b 1
)

echo Firebase CLI found!
echo.

REM Check if logged in
firebase projects:list >nul 2>&1
if %errorlevel% neq 0 (
    echo [INFO] Not logged in to Firebase
    echo Logging in...
    firebase login
)

echo.
echo Deploying Firestore rules...
echo.

firebase deploy --only firestore:rules

if %errorlevel% equ 0 (
    echo.
    echo ========================================
    echo  SUCCESS! Rules deployed successfully
    echo ========================================
    echo.
    echo You can now:
    echo   1. Go back to admin panel
    echo   2. Try saving a page again
    echo   3. It should work now!
    echo.
) else (
    echo.
    echo ========================================
    echo  DEPLOYMENT FAILED
    echo ========================================
    echo.
    echo Please deploy manually:
    echo   1. Go to https://console.firebase.google.com/
    echo   2. Select your project
    echo   3. Go to Firestore Database ^> Rules
    echo   4. Copy content from firestore.rules
    echo   5. Paste and click Publish
    echo.
)

pause
