import { getPerformances } from '$lib/server/cms';
import { calculatePagination, getPaginatedItems } from '$lib/utils/pagination';
import type { PageServerLoad } from './$types';

export const prerender = false;
export const config = { isr: { expiration: 60 } };

export const load: PageServerLoad = async ({ url }) => {
	const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);
	const itemsPerPage = 6;
	const performances = await getPerformances();
	const pagination = calculatePagination(page, performances.length, itemsPerPage);
	const paginatedPerformances = getPaginatedItems(performances, page, itemsPerPage);

	return {
		performances: paginatedPerformances,
		pagination
	};
};
