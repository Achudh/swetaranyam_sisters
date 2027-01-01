import { error } from '@sveltejs/kit';

export const SESSION_COOKIE_NAME = 'sw_admin_session';
// 5 days session cookie TTL
export const SESSION_MAX_AGE_MS = 5 * 24 * 60 * 60 * 1000;

export function requireAdmin(locals: App.Locals): App.AdminSessionUser {
	if (!locals.user) {
		throw error(401, 'Unauthorized');
	}
	return locals.user;
}

export function isSafeHttpOrRelativeUrl(value: string): boolean {
	const trimmed = value.trim();
	if (!trimmed) return true;
	if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
	try {
		const parsed = new URL(trimmed);
		return parsed.protocol === 'https:' || parsed.protocol === 'http:';
	} catch {
		return false;
	}
}
