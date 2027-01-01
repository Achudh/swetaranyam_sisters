import { json, type RequestHandler } from '@sveltejs/kit';
import { FieldValue } from 'firebase-admin/firestore';
import { requireAdmin } from '$lib/server/auth';
import { getAdminDb } from '$lib/server/firebaseAdmin';

const VALID_STATUSES = new Set(['new', 'read', 'replied', 'archived']);

export const PATCH: RequestHandler = async ({ params, request, locals }) => {
	const user = requireAdmin(locals);
	const id = params.id ?? '';
	if (!id) return json({ error: 'Missing ID.' }, { status: 400 });

	const db = getAdminDb();
	if (!db) return json({ error: 'Firebase Admin is not configured.' }, { status: 503 });

	const body = (await request.json()) as { status?: string; notes?: string };
	const updates: Record<string, unknown> = {
		updatedAt: FieldValue.serverTimestamp(),
		updatedBy: user.email
	};

	if (body.status !== undefined) {
		if (!VALID_STATUSES.has(body.status)) {
			return json({ error: 'Invalid status.' }, { status: 400 });
		}
		updates.status = body.status;
	}
	if (typeof body.notes === 'string') {
		updates.notes = body.notes.slice(0, 4000);
	}

	await db.collection('contact_submissions').doc(id).set(updates, { merge: true });
	return json({ success: true });
};

export const DELETE: RequestHandler = async ({ params, locals }) => {
	requireAdmin(locals);
	const id = params.id ?? '';
	if (!id) return json({ error: 'Missing ID.' }, { status: 400 });

	const db = getAdminDb();
	if (!db) return json({ error: 'Firebase Admin is not configured.' }, { status: 503 });

	await db.collection('contact_submissions').doc(id).delete();
	return json({ success: true });
};
