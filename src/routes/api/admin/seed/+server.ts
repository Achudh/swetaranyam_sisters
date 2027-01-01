import { json, type RequestHandler } from '@sveltejs/kit';
import { requireAdmin } from '$lib/server/auth';
import { isAdminConfigured } from '$lib/server/firebaseAdmin';
import { seedDefaultsIfEmpty } from '$lib/server/cms';

export const POST: RequestHandler = async ({ locals }) => {
	requireAdmin(locals);

	if (!isAdminConfigured()) {
		return json({ error: 'Firebase Admin is not configured.' }, { status: 503 });
	}

	try {
		const seeded = await seedDefaultsIfEmpty();
		return json({ success: true, seeded });
	} catch (err) {
		console.error('Seed error:', err);
		return json({ error: 'Failed to seed default content.' }, { status: 500 });
	}
};
