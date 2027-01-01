import { json, type RequestHandler } from '@sveltejs/kit';
import { requireAdmin } from '$lib/server/auth';
import { getAdminDb } from '$lib/server/firebaseAdmin';
import type { ContactStatus, ContactSubmission } from '$lib/types';

function toIsoString(value: unknown): string {
	if (!value) return new Date(0).toISOString();
	if (typeof value === 'string') return value;
	if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
		return (value as { toDate: () => Date }).toDate().toISOString();
	}
	return new Date(0).toISOString();
}

export const GET: RequestHandler = async ({ locals }) => {
	requireAdmin(locals);

	const db = getAdminDb();
	if (!db) {
		return json({ error: 'Firebase Admin is not configured.' }, { status: 503 });
	}

	const snap = await db.collection('contact_submissions').orderBy('createdAt', 'desc').limit(500).get();
	const items: ContactSubmission[] = snap.docs.map((doc) => {
		const d = doc.data();
		return {
			id: doc.id,
			name: String(d.name ?? ''),
			email: String(d.email ?? ''),
			organization: String(d.organization ?? ''),
			phone: String(d.phone ?? ''),
			message: String(d.message ?? ''),
			status: (d.status as ContactStatus) || 'new',
			notes: String(d.notes ?? ''),
			createdAt: toIsoString(d.createdAt),
			updatedAt: d.updatedAt ? toIsoString(d.updatedAt) : undefined
		};
	});

	return json({ items });
};
