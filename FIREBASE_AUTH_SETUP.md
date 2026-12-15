# Alohomora Firebase Google + Facebook Authentication

## What is configured

- Firebase Web SDK is imported through npm in `frontend/alohomora_frontend/js/firebase-auth.js`.
- Google and Facebook popup sign-in are connected to the existing login/signup buttons.
- The frontend sends the Firebase ID token to `POST /api/auth/firebase`.
- The backend verifies the token with Firebase Admin SDK and creates/loads the MongoDB user.
- Social sign-up cannot create an Admin account. Admin users must be provisioned by an authorized administrator.

## Security action required

A Firebase service-account JSON containing a private key was included in the uploaded source archive. Treat that key as compromised:
1. In Google Cloud Console, open IAM & Admin > Service Accounts > the Firebase Admin SDK service account > Keys.
2. Delete/revoke the exposed key.
3. Generate a replacement key.
4. Never commit or send the replacement JSON through chat or GitHub.

The replacement service-account JSON is intentionally NOT included in this ZIP.

## One-time setup on each developer laptop

### 1. Requirements
Install a current Node.js LTS release, MongoDB (local or Atlas), and Git.

### 2. Frontend
```bash
cd frontend
npm install
```

The Firebase Web configuration for the registered Alohomora web app is in:
`frontend/alohomora_frontend/js/firebase-config.js`

The Firebase web API key is a browser identifier, not a service-account private key. Configure API key restrictions in Google Cloud Console for production.

### 3. Backend
```bash
cd backend
npm install
copy .env.example .env
```

On macOS/Linux use `cp .env.example .env` instead of `copy`.

Edit `backend/.env`:
- Set `MONGO_URI` to your local MongoDB URI or your own authorized MongoDB Atlas connection string.
- Set `GOOGLE_APPLICATION_CREDENTIALS=./credentials/firebase-service-account.json`.

Create `backend/credentials/` and place your own newly generated service-account JSON there, named exactly:
`firebase-service-account.json`

That folder is ignored by Git. Do not commit the JSON file.

The backend loads `.env` via `dotenv` and Firebase Admin uses Application Default Credentials. Run backend commands with `backend` as the working directory so the relative credential path resolves correctly.

### 4. Firebase Console settings
In Firebase Console for project `alohamora-77060`:
- Authentication > Sign-in method: enable Google and Facebook.
- Authentication > Settings > Authorized domains: add `localhost`.
- Facebook provider: enter the Meta App ID and App Secret in Firebase.
- In Meta Facebook Login settings, add the exact Firebase OAuth handler URL to Valid OAuth Redirect URIs.
- Add developer/tester accounts in Meta while the Meta app is in Development mode.

### 5. Run locally
Terminal 1:
```bash
cd backend
npm run dev
```

Terminal 2:
```bash
cd frontend
npm run dev
```

Open the Vite-served login page:
`http://localhost:5173/alohomora_frontend/index.html`

The backend health endpoint is:
`http://localhost:5000/api/health`

If the backend runs on another host/port, create `frontend/.env.local` with:
`VITE_API_BASE_URL=http://YOUR_BACKEND_HOST:5000`

## Important limitations

- MongoDB must be reachable before the backend starts.
- Every developer needs their own local `.env`, MongoDB access, and securely provisioned Firebase service-account credentials.
- Google/Facebook provider setup and Meta app roles/test mode must be completed in Firebase/Meta dashboards.
- Existing email/password and password-reset code in `js/auth.js` still uses localStorage demo logic. It is not production authentication and is separate from the Firebase social-login flow.
- Customer dashboard page is not present in this frontend. Current social sign-up form is set to Vendor; Admin cannot self-register through social login.
