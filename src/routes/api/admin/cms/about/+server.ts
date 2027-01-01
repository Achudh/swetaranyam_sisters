import { json, type RequestHandler } from '@sveltejs/kit';
import { FieldValue } from 'firebase-admin/firestore';
import { requireAdmin, isSafeHttpOrRelativeUrl } from '$lib/server/auth';
import { getAdminDb } from '$lib/server/firebaseAdmin';
import { getAboutContent } from '$lib/server/cms';

export const GET: RequestHandler = async ({ locals }) => {
	requireAdmin(locals);
	const about = await getAboutContent();
	return json({ about });
};

export const PUT: RequestHandler = async ({ request, locals }) => {
	const user = requireAdmin(locals);

	const db = getAdminDb();
	if (!db) {
		return json({ error: 'Firebase Admin is not configured.' }, { status: 503 });
	}

	const body = (await request.json()) as Record<string, unknown>;
	if (typeof body.heroImage === 'string' && body.heroImage.trim() && !isSafeHttpOrRelativeUrl(body.heroImage)) {
		return json({ error: 'Invalid hero image URL.' }, { status: 400 });
	}

	await db
		.collection('site_settings')
		.doc('about')
		.set(
			{
				...body,
				updatedAt: FieldValue.serverTimestamp(),
				updatedBy: user.email
			},
			{ merge: true }
		);

	return json({ success: true });
};
