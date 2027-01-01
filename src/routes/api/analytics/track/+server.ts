import { json, type RequestHandler } from '@sveltejs/kit';
import { recordAnalyticsEvent } from '$lib/server/analytics';

const ALLOWED_TYPES = new Set(['pageview', 'music_play', 'video_play']);

export const POST: RequestHandler = async ({ request }) => {
	try {
		const body = await request.json();
		const type = typeof body?.type === 'string' ? body.type : '';
		if (!ALLOWED_TYPES.has(type)) {
			return json({ ok: false }, { status: 400 });
		}

		const path = typeof body?.path === 'string' ? body.path.slice(0, 120) : '/';
		if (path.startsWith('/admin') || path.startsWith('/api')) {
			return json({ ok: true });
		}

		const label = typeof body?.label === 'string' ? body.label.slice(0, 100) : '';
		const referrer = typeof body?.referrer === 'string' ? body.referrer.slice(0, 300) : '';

		await recordAnalyticsEvent(type as 'pageview' | 'music_play' | 'video_play', {
			path,
			label,
			referrer
		});

		return json({ ok: true });
	} catch {
		return json({ ok: false }, { status: 200 });
	}
};
