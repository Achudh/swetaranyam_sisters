import { json, type RequestHandler } from '@sveltejs/kit';
import { FieldValue } from 'firebase-admin/firestore';
import { requireAdmin, isSafeHttpOrRelativeUrl } from '$lib/server/auth';
import { getAdminDb } from '$lib/server/firebaseAdmin';
import { CMS_COLLECTIONS, isCmsCollectionSlug } from '$lib/server/cms';

function validateUrls(data: Record<string, unknown>): string | null {
	for (const key of ['image', 'src', 'thumb', 'thumbnail', 'url', 'videoUrl', 'locationUrl', 'buyUrl', 'listenUrl']) {
		const val = data[key];
		if (typeof val === 'string' && val.trim() && !isSafeHttpOrRelativeUrl(val)) {
			return `Invalid URL in field "${key}". Use https://, http://, or a relative /path.`;
		}
	}
	return null;
}

export const PUT: RequestHandler = async ({ params, request, locals }) => {
	const user = requireAdmin(locals);

	const slug = params.collection ?? '';
	const id = params.id ?? '';
	if (!isCmsCollectionSlug(slug) || !id) {
		return json({ error: 'Invalid collection or ID.' }, { status: 400 });
	}

	const db = getAdminDb();
	if (!db) {
		return json({ error: 'Firebase Admin is not configured.' }, { status: 503 });
	}

	const body = (await request.json()) as Record<string, unknown>;
	const { id: _ignoredId, ...data } = body;
	void _ignoredId;

	const urlError = validateUrls(data);
	if (urlError) {
		return json({ error: urlError }, { status: 400 });
	}

	await db
		.collection(CMS_COLLECTIONS[slug])
		.doc(id)
		.set(
			{
				...data,
				updatedAt: FieldValue.serverTimestamp(),
				updatedBy: user.email
			},
			{ merge: true }
		);

	return json({ success: true, id });
};

export const DELETE: RequestHandler = async ({ params, locals }) => {
	requireAdmin(locals);

	const slug = params.collection ?? '';
	const id = params.id ?? '';
	if (!isCmsCollectionSlug(slug) || !id) {
		return json({ error: 'Invalid collection or ID.' }, { status: 400 });
	}

	const db = getAdminDb();
	if (!db) {
		return json({ error: 'Firebase Admin is not configured.' }, { status: 503 });
	}

	await db.collection(CMS_COLLECTIONS[slug]).doc(id).delete();
	return json({ success: true });
};
