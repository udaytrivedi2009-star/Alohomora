import { App, cert, getApp, getApps, initializeApp } from 'firebase-admin/app';
import { DecodedIdToken, getAuth } from 'firebase-admin/auth';
import { env } from './env';
import { AppError, UnauthorizedError } from '../application/errors/AppError';

function getFirebaseApp(): App {
  if (getApps().length > 0) {
    return getApp();
  }

  if (!env.firebaseProjectId || !env.firebaseClientEmail || !env.firebasePrivateKey) {
    throw new AppError('Firebase Admin SDK is not configured on the server', 500);
  }

  return initializeApp({
    credential: cert({
      projectId: env.firebaseProjectId,
      clientEmail: env.firebaseClientEmail,
      privateKey: env.firebasePrivateKey.replace(/\\n/g, '\n'),
    }),
  });
}

export async function verifyFirebaseIdToken(idToken: string): Promise<DecodedIdToken> {
  const app = getFirebaseApp();

  try {
    return await getAuth(app).verifyIdToken(idToken);
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new UnauthorizedError('Invalid or expired Firebase ID token');
  }
}
