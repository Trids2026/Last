# WINDS NGO Application System - PRD

## Original Problem Statement
Modifications to WINDS NGO application system:
1. Remove Video Option (Step 3) - hide/skip but keep code
2. Admin to have access to all applicant inputs including uploaded documents and screening answers
3. Connect windsempowerment@gmail.com Google Drive for admin document storage/download
4. Add Photography to skill sets under tech skills

## User Choices
- Google Drive: Both upload and download functionality
- Authentication: Emergent-managed Google OAuth
- Admin Document Viewing: Both preview and download
- Photography: Under tech skills alongside Graphics Design and UI/UX

## Architecture
- **Frontend**: React.js with Tailwind CSS
- **Backend**: FastAPI (Python)
- **Database**: MongoDB
- **Authentication**: Emergent-managed Google OAuth
- **File Storage**: Emergent Object Storage + Google Drive integration
- **Email**: SendGrid

## What's Been Implemented (March 31, 2026)

### 1. Video Step Hidden
- Step 3 (Video) removed from visible progress bar
- Application now shows 5 steps: Personal Info → Documents → Screening → Motivation → Submit
- Video code kept intact but skipped in navigation
- Video link field still stored if provided

### 2. Enhanced Admin Dashboard
- Application detail dialog now has 3 tabs:
  - **Basic Info**: Personal details, motivation, video link (if any)
  - **Documents**: View/Download uploaded documents (birth certificate, education cert, passport photo)
  - **Screening**: View all 10 screening question answers with questions and responses

### 3. Google Drive Integration
- OAuth flow added for admin to connect Google Drive
- Dashboard shows Drive connection status
- Endpoints available:
  - `/api/drive/connect` - Initiate OAuth
  - `/api/drive/callback` - Handle OAuth callback
  - `/api/drive/status` - Check connection status
  - `/api/drive/upload/{file_id}` - Upload file to Drive
  - `/api/drive/files` - List Drive files
  - `/api/drive/download/{drive_id}` - Download from Drive

### 4. Photography Skill Added
- Added to skill options in application form
- Added to admin filter dropdown
- Positioned alongside Graphics Design and UI/UX (tech skills)

### 5. Data Model Updates
- Application model extended with:
  - `documents`: Object with birth_certificate, education_certificate, passport_photo
  - `screening_answers`: Array of {question_id, question, answer}
  - `video_link`: Optional string

## Core Requirements (Static)
- Age validation: 18-35 years
- Duplicate email prevention
- File uploads: JPG, PNG, PDF (max 10MB)
- 10 random screening questions per applicant
- Admin-only access to applications/contacts

## Prioritized Backlog

### P0 (Critical)
- ✅ Video step hidden
- ✅ Photography skill added
- ✅ Admin can view documents and screening answers

### P1 (High)
- ✅ Google Drive OAuth integration ready
- ⏳ Google Drive credentials need to be configured (requires Google Cloud Console setup)

### P2 (Medium)
- Auto-sync documents to Google Drive on submission
- Bulk document download for admin

## Next Tasks
1. User needs to configure Google OAuth credentials in Google Cloud Console
2. Add credentials to `/app/backend/.env`:
   - GOOGLE_CLIENT_ID
   - GOOGLE_CLIENT_SECRET
3. Test Google Drive connection flow
4. Consider adding bulk document operations for admin

## Files Modified
- `/app/frontend/src/pages/ApplicationPage.js` - Hidden video step, added photography, enhanced submission
- `/app/frontend/src/pages/AdminDashboard.js` - Added tabbed detail view, Drive connection UI
- `/app/backend/server.py` - Extended models, Google Drive endpoints
- `/app/backend/.env` - Added Google Drive config placeholders
