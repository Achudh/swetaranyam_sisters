import { env } from '$env/dynamic/private';
import { initializeApp, getApps, cert, type App, type ServiceAccount } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';

let cachedApp: App | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;

function parseServiceAccount(): ServiceAccount | null {
	const raw = env.FIREBASE_SERVICE_ACCOUNT_KEY?.trim();
	if (raw) {
		try {
			const parsed = JSON.parse(raw) as ServiceAccount & { private_key?: string };
			if (parsed.private_key) {
				parsed.private_key = parsed.private_key.replace(/\\n/g, '\n');
			}
			return parsed;
		} catch (err) {
			console.error('Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY:', err);
			return null;
		}
	}

	const projectId = env.FIREBASE_PROJECT_ID?.trim();
	const clientEmail = env.FIREBASE_CLIENT_EMAIL?.trim();
	const privateKey = env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n').trim();
	if (projectId && clientEmail && privateKey) {
		return { projectId, clientEmail, privateKey };
	}

	return null;
}

export function isAdminConfigured(): boolean {
	return parseServiceAccount() !== null;
}

export function isBlobConfigured(): boolean {
	return Boolean(env.BLOB_READ_WRITE_TOKEN?.trim());
}

export function getBootstrapAdminEmails(): string[] {
	const raw = env.ADMIN_EMAILS ?? '';
	return raw
		.split(',')
		.map((e) => e.trim().toLowerCase())
		.filter(Boolean);
}

export function getMissingEnvVars(): string[] {
	const missing: string[] = [];
	if (!isAdminConfigured()) {
		missing.push('FIREBASE_SERVICE_ACCOUNT_KEY');
	}
	if (getBootstrapAdminEmails().length === 0) {
		missing.push('ADMIN_EMAILS');
	}
	if (!isBlobConfigured()) {
		missing.push('BLOB_READ_WRITE_TOKEN');
	}
	return missing;
}

function getAdminApp(): App | null {
	if (cachedApp) return cachedApp;

	const existing = getApps();
	if (existing.length > 0) {
		cachedApp = existing[0];
		return cachedApp;
	}

	const serviceAccount = parseServiceAccount();
	if (!serviceAccount) return null;

	cachedApp = initializeApp({
		credential: cert(serviceAccount)
	});
	return cachedApp;
}

export function getAdminAuth(): Auth | null {
	if (cachedAuth) return cachedAuth;
	const app = getAdminApp();
	if (!app) return null;
	cachedAuth = getAuth(app);
	return cachedAuth;
}

export function getAdminDb(): Firestore | null {
	if (cachedDb) return cachedDb;
	const app = getAdminApp();
	if (!app) return null;
	cachedDb = getFirestore(app);
	return cachedDb;
}

export function isBootstrapAdmin(email: string): boolean {
	const normalized = email.trim().toLowerCase();
	return getBootstrapAdminEmails().includes(normalized);
}

export async function isEmailAllowedAdmin(email: string): Promise<boolean> {
	const normalized = email.trim().toLowerCase();
	if (!normalized) return false;
	if (isBootstrapAdmin(normalized)) return true;

	const db = getAdminDb();
	if (!db) return false;

	try {
		const doc = await db.collection('admin_users').doc(normalized).get();
		return doc.exists && doc.data()?.active !== false;
	} catch (err) {
		console.error('Error checking admin_users allowlist:', err);
		return false;
	}
}
