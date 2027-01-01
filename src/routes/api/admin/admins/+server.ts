import { json, type RequestHandler } from '@sveltejs/kit';
import { FieldValue } from 'firebase-admin/firestore';
import { requireAdmin } from '$lib/server/auth';
import { getAdminDb, getBootstrapAdminEmails, isBootstrapAdmin } from '$lib/server/firebaseAdmin';
import type { AdminUserRecord } from '$lib/types';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const GET: RequestHandler = async ({ locals }) => {
	requireAdmin(locals);

	const bootstrap = getBootstrapAdminEmails();
	const items: AdminUserRecord[] = bootstrap.map((email) => ({
		email,
		addedBy: 'ADMIN_EMAILS env',
		addedAt: '',
		active: true,
		isBootstrap: true
	}));

	const db = getAdminDb();
	if (db) {
		const snap = await db.collection('admin_users').get();
		for (const doc of snap.docs) {
			const email = doc.id.toLowerCase();
			if (bootstrap.includes(email)) continue;
			const d = doc.data();
			items.push({
				email,
				addedBy: String(d.addedBy ?? ''),
				addedAt: d.addedAt?.toDate ? d.addedAt.toDate().toISOString() : '',
				active: d.active !== false,
				isBootstrap: false
			});
		}
	}

	return json({ items });
};

export const POST: RequestHandler = async ({ request, locals }) => {
	const user = requireAdmin(locals);
	const db = getAdminDb();
	if (!db) return json({ error: 'Firebase Admin is not configured.' }, { status: 503 });

	const body = (await request.json()) as { email?: string };
	const email = String(body?.email ?? '').trim().toLowerCase();
	if (!EMAIL_RE.test(email)) {
		return json({ error: 'Please enter a valid Google email address.' }, { status: 400 });
	}

	await db.collection('admin_users').doc(email).set({
		email,
		addedBy: user.email,
		addedAt: FieldValue.serverTimestamp(),
		active: true
	});

	return json({ success: true, email }, { status: 201 });
};

export const DELETE: RequestHandler = async ({ request, locals }) => {
	requireAdmin(locals);
	const db = getAdminDb();
	if (!db) return json({ error: 'Firebase Admin is not configured.' }, { status: 503 });

	const body = (await request.json()) as { email?: string };
	const email = String(body?.email ?? '').trim().toLowerCase();
	if (!email) return json({ error: 'Missing email.' }, { status: 400 });

	if (isBootstrapAdmin(email)) {
		return json(
			{ error: 'Bootstrap admins from ADMIN_EMAILS cannot be removed here. Edit the Vercel env var instead.' },
			{ status: 400 }
		);
	}

	await db.collection('admin_users').doc(email).delete();
	return json({ success: true });
};
