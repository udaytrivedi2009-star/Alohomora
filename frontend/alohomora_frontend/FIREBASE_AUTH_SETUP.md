# Alohomora Firebase Google + Facebook Authentication

## 1. Firebase web configuration
1. Firebase Console → Project settings → Your apps → select the Web app.
2. Copy the Firebase config into `js/firebase-config.js`.
3. Firebase Console → Authentication → Settings → Authorized domains: add `localhost` for local development and your deployed domain later.
4. Authentication → Sign-in providers: enable Google and Facebook.

## 2. Meta configuration
1. Meta Developers → App settings → Basic: copy App ID and App Secret into Firebase Authentication → Facebook provider.
2. In Firebase Facebook provider settings, copy the OAuth redirect URI and add it to Meta → Facebook Login → Settings → Valid OAuth Redirect URIs.
3. Keep the Meta app in Development mode while testing and add your Facebook account as an app role/tester.

## 3. Firebase Admin SDK (backend)
1. Firebase Console → Project settings → Service accounts → Generate new private key.
2. Save the JSON securely outside the repository, e.g. `backend/secrets/firebase-service-account.json`. Do not commit it.
3. In the terminal, set the environment variable before starting the backend:
   - PowerShell: `$env:GOOGLE_APPLICATION_CREDENTIALS="C:\path\to\firebase-service-account.json"`
   - CMD: `set GOOGLE_APPLICATION_CREDENTIALS=C:\path\to\firebase-service-account.json`
4. Install backend dependencies: `cd backend` then `npm install`.
5. Ensure MongoDB is running and configure `MONGO_URI` in `backend/.env`.
6. Start backend: `npm run dev`.

## 4. Run frontend
Serve `frontend/alohomora_frontend` using VS Code Live Server (or another local HTTP server). Do not open the HTML file directly with `file://`. Add the exact local origin to Firebase Authentication → Settings → Authorized domains if Firebase requests it.

## 5. Role security
- Social sign-up can create Vendor or Customer profiles.
- Admin accounts cannot be created through public social sign-up. Provision admin users directly through a trusted admin process.
- Backend verifies Firebase ID tokens and determines the role from MongoDB; never trust a role stored only in browser localStorage.

## API
`POST http://localhost:5000/api/auth/firebase` with `{ idToken, intent: "login" | "signup", requestedRole }`.
