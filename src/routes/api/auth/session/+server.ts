import { json, type RequestHandler } from '@sveltejs/kit';
import { dev } from '$app/environment';
import {
	getAdminAuth,
	isAdminConfigured,
	isEmailAllowedAdmin
} from '$lib/server/firebaseAdmin';
import { SESSION_COOKIE_NAME, SESSION_MAX_AGE_MS } from '$lib/server/auth';

export const POST: RequestHandler = async ({ request, cookies }) => {
	if (!isAdminConfigured()) {
		return json(
			{
				error:
					'Server authentication is not configured yet. Add FIREBASE_SERVICE_ACCOUNT_KEY and ADMIN_EMAILS in Vercel environment variables.'
			},
			{ status: 503 }
		);
	}

	const adminAuth = getAdminAuth();
	if (!adminAuth) {
		return json({ error: 'Firebase Admin unavailable.' }, { status: 503 });
	}

	let idToken = '';
	try {
		const body = await request.json();
		idToken = typeof body?.idToken === 'string' ? body.idToken : '';
	} catch {
		return json({ error: 'Invalid request body.' }, { status: 400 });
	}

	if (!idToken) {
		return json({ error: 'Missing ID token.' }, { status: 400 });
	}

	try {
		const decoded = await adminAuth.verifyIdToken(idToken, true);
		const email = (decoded.email ?? '').toLowerCase();

		if (!email || decoded.email_verified === false) {
			return json({ error: 'A verified Google email is required.' }, { status: 403 });
		}

		const allowed = await isEmailAllowedAdmin(email);
		if (!allowed) {
			return json(
				{
					error: `${email} is not authorized to access the admin panel. Ask an existing admin to add it.`
				},
				{ status: 403 }
			);
		}

		const sessionCookie = await adminAuth.createSessionCookie(idToken, {
			expiresIn: SESSION_MAX_AGE_MS
		});

		cookies.set(SESSION_COOKIE_NAME, sessionCookie, {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			secure: !dev,
			maxAge: Math.floor(SESSION_MAX_AGE_MS / 1000)
		});

		return json({ success: true, email });
	} catch (err) {
		console.error('Session creation error:', err);
		return json({ error: 'Authentication failed. Please try again.' }, { status: 401 });
	}
};

export const DELETE: RequestHandler = async ({ cookies }) => {
	const existing = cookies.get(SESSION_COOKIE_NAME);
	const adminAuth = getAdminAuth();

	if (existing && adminAuth) {
		try {
			const decoded = await adminAuth.verifySessionCookie(existing);
			await adminAuth.revokeRefreshTokens(decoded.sub);
		} catch {
			// Ignore invalid/expired token on logout
		}
	}

	cookies.delete(SESSION_COOKIE_NAME, { path: '/' });
	return json({ success: true });
};
