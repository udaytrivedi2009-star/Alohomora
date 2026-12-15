# Google & Facebook Authentication Setup Guide

Your Alohomora frontend is already wired to support **Google Identity Services (OAuth 2.0)** and **Meta Facebook Login SDK** inside `js/auth.js` and `js/oauth-config.js`.

## 1. Google Authentication Setup
1. Go to the **Google Cloud Console** (`https://console.cloud.google.com/`).
2. Create or select a project, then open **APIs & Services > OAuth consent screen** and configure it as **External**.
3. Open **APIs & Services > Credentials > Create Credentials > OAuth client ID**.
4. Choose **Web application**.
5. Under **Authorized JavaScript origins**, add your local VS Code Live Server URLs:
   - `http://127.0.0.1:5500`
   - `http://localhost:5500`
6. Copy the generated **Client ID** (ends with `.apps.googleusercontent.com`).
7. Paste it into `frontend/alohomora_frontend/js/oauth-config.js`:
   ```js
   GOOGLE_CLIENT_ID: '1234567890-abcdef.apps.googleusercontent.com',
   ```

## 2. Facebook Authentication Setup
1. Go to **Meta for Developers** (`https://developers.facebook.com/`).
2. Click **My Apps > Create App** and select **Consumer / Authenticate and request data from users with Facebook Login**.
3. Add the **Facebook Login** product and go to **Facebook Login > Settings**.
4. Under **Valid OAuth Redirect URIs** / **Allowed Domains for the JavaScript SDK**, add:
   - `http://localhost:5500/`
   - `http://127.0.0.1:5500/`
5. Copy your **App ID** from **App Settings > Basic**.
6. Paste it into `frontend/alohomora_frontend/js/oauth-config.js`:
   ```js
   FACEBOOK_APP_ID: 'your-numeric-app-id',
   ```

## 3. Running in VS Code
- Open `frontend/alohomora_frontend/index.html` using the **Live Server** extension in VS Code (note: Google & Facebook OAuth popups require `http://localhost` or `http://127.0.0.1`, not `file://`).
- Until you add your Client ID / App ID, clicking Google or Facebook opens the built-in account selector modal so you can still test the full portal flow.
