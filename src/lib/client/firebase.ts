import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';

const firebaseConfig = {
	apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
	authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
	projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
	storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
	messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
	appId: import.meta.env.VITE_FIREBASE_APP_ID
};

let appInstance: FirebaseApp | null = null;

function getClientApp(): FirebaseApp {
	if (appInstance) return appInstance;
	appInstance = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
	return appInstance;
}

export async function signInWithGoogleForAdmin(): Promise<{ idToken: string; email: string }> {
	const app = getClientApp();
	const auth = getAuth(app);
	const provider = new GoogleAuthProvider();
	provider.setCustomParameters({ prompt: 'select_account' });

	const credential = await signInWithPopup(auth, provider);
	const idToken = await credential.user.getIdToken(true);
	const email = credential.user.email ?? '';

	// Immediately clear client auth persistence — server HttpOnly cookie is the source of truth
	await signOut(auth);

	return { idToken, email };
}
