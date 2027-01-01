import { getAnalyticsDays } from '$lib/server/analytics';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const rangeParam = url.searchParams.get('days');
	const days = rangeParam === '7' ? 7 : 30;
	const series = await getAnalyticsDays(days);

	const totals = series.reduce(
		(acc, day) => {
			acc.pageviews += day.pageviews;
			acc.musicPlays += day.musicPlays;
			acc.videoPlays += day.videoPlays;
			acc.contactSubmits += day.contactSubmits;
			return acc;
		},
		{ pageviews: 0, musicPlays: 0, videoPlays: 0, contactSubmits: 0 }
	);

	function aggregate(key: 'paths' | 'referrers' | 'tracks') {
		const map = new Map<string, number>();
		for (const day of series) {
			for (const [k, v] of Object.entries(day[key] || {})) {
				map.set(k, (map.get(k) ?? 0) + Number(v || 0));
			}
		}
		return [...map.entries()]
			.sort((a, b) => b[1] - a[1])
			.slice(0, 10)
			.map(([name, count]) => ({ name, count }));
	}

	return {
		days,
		series,
		totals,
		topPaths: aggregate('paths'),
		topReferrers: aggregate('referrers'),
		topTracks: aggregate('tracks')
	};
};
