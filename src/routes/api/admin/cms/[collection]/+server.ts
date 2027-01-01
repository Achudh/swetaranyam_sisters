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

export const GET: RequestHandler = async ({ params, locals }) => {
	requireAdmin(locals);

	const slug = params.collection ?? '';
	if (!isCmsCollectionSlug(slug)) {
		return json({ error: 'Unknown collection.' }, { status: 404 });
	}

	const db = getAdminDb();
	if (!db) {
		return json({ error: 'Firebase Admin is not configured.' }, { status: 503 });
	}

	const snap = await db.collection(CMS_COLLECTIONS[slug]).get();
	const items = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
	return json({ items });
};

export const POST: RequestHandler = async ({ params, request, locals }) => {
	const user = requireAdmin(locals);

	const slug = params.collection ?? '';
	if (!isCmsCollectionSlug(slug)) {
		return json({ error: 'Unknown collection.' }, { status: 404 });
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

	const ref = await db.collection(CMS_COLLECTIONS[slug]).add({
		...data,
		createdAt: FieldValue.serverTimestamp(),
		updatedAt: FieldValue.serverTimestamp(),
		updatedBy: user.email
	});

	return json({ success: true, id: ref.id }, { status: 201 });
};
