import { getResearchWorks } from '$lib/server/cms';
import type { PageServerLoad } from './$types';

export const prerender = false;
export const config = { isr: { expiration: 60 } };

export const load: PageServerLoad = async () => {
	const researchWorks = await getResearchWorks();
	return { researchWorks };
};
