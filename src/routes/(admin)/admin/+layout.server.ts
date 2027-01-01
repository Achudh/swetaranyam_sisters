import { getMissingEnvVars, isBlobConfigured, isAdminConfigured } from '$lib/server/firebaseAdmin';
import { getCollectionCounts } from '$lib/server/cms';
import type { LayoutServerLoad } from './$types';

export const prerender = false;

export const load: LayoutServerLoad = async ({ locals }) => {
	const missingEnvVars = getMissingEnvVars();
	const counts = locals.user ? await getCollectionCounts() : null;

	return {
		user: locals.user,
		isAdminConfigured: isAdminConfigured(),
		isBlobConfigured: isBlobConfigured(),
		missingEnvVars,
		counts
	};
};
