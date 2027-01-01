import { redirect, type Handle } from '@sveltejs/kit';
import {
	getAdminAuth,
	isBootstrapAdmin,
	isEmailAllowedAdmin
} from '$lib/server/firebaseAdmin';
import { SESSION_COOKIE_NAME } from '$lib/server/auth';

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.user = null;

	const pathname = event.url.pathname;
	const needsAuth =
		pathname === '/admin' ||
		pathname.startsWith('/admin/') ||
		pathname.startsWith('/api/admin/');

	const sessionCookie = event.cookies.get(SESSION_COOKIE_NAME);

	if (sessionCookie) {
		const adminAuth = getAdminAuth();
		if (adminAuth) {
			try {
				const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
				const email = (decoded.email ?? '').toLowerCase();
				if (email && (await isEmailAllowedAdmin(email))) {
					event.locals.user = {
						uid: decoded.uid,
						email,
						name: (decoded.name as string | undefined) ?? email.split('@')[0],
						picture: (decoded.picture as string | undefined) ?? '',
						isBootstrap: isBootstrapAdmin(email)
					};
				} else {
					event.cookies.delete(SESSION_COOKIE_NAME, { path: '/' });
				}
			} catch {
				event.cookies.delete(SESSION_COOKIE_NAME, { path: '/' });
			}
		}
	}

	if (needsAuth) {
		const isLoginPage = pathname === '/admin/login';
		const isApiRoute = pathname.startsWith('/api/admin/');

		if (!isLoginPage && !event.locals.user) {
			if (isApiRoute) {
				return new Response(JSON.stringify({ error: 'Unauthorized' }), {
					status: 401,
					headers: { 'Content-Type': 'application/json' }
				});
			}
			throw redirect(303, '/admin/login');
		}
	}

	const response = await resolve(event);

	if (pathname === '/admin' || pathname.startsWith('/admin/')) {
		response.headers.set('X-Robots-Tag', 'noindex, nofollow');
		response.headers.set('Cache-Control', 'no-store');
	}

	return response;
};
