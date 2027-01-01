import { FieldValue } from 'firebase-admin/firestore';
import { getAdminDb } from './firebaseAdmin';
import type { AnalyticsDay } from '$lib/types';

function todayKey(): string {
	return new Date().toISOString().slice(0, 10);
}

// Firestore map keys cannot safely contain dots, slashes, or leading/trailing double underscores
function sanitizeKey(raw: string): string {
	return raw
		.trim()
		.slice(0, 80)
		.replace(/[.~*/[\]]+/g, '_')
		.replace(/^_+|_+$/g, '') || 'home';
}

export async function recordAnalyticsEvent(
	type: 'pageview' | 'music_play' | 'video_play' | 'contact_submit',
	options: { path?: string; label?: string; referrer?: string } = {}
): Promise<void> {
	const db = getAdminDb();
	if (!db) return;

	const key = todayKey();
	const ref = db.collection('analytics_daily').doc(key);

	const updates: Record<string, unknown> = {
		date: key,
		updatedAt: FieldValue.serverTimestamp()
	};

	if (type === 'pageview') {
		updates.pageviews = FieldValue.increment(1);
		const safePath = sanitizeKey((options.path || '/').replace(/^\//, '') || 'home');
		updates[`paths.${safePath}`] = FieldValue.increment(1);

		if (options.referrer) {
			try {
				const host = new URL(options.referrer).hostname.replace(/^www\./, '');
				if (host && !host.includes('swetaranyamsisters') && !host.includes('localhost')) {
					updates[`referrers.${sanitizeKey(host)}`] = FieldValue.increment(1);
				}
			} catch {
				// ignore malformed referrer
			}
		}
	} else if (type === 'music_play') {
		updates.musicPlays = FieldValue.increment(1);
		if (options.label) {
			updates[`tracks.${sanitizeKey(options.label)}`] = FieldValue.increment(1);
		}
	} else if (type === 'video_play') {
		updates.videoPlays = FieldValue.increment(1);
	} else if (type === 'contact_submit') {
		updates.contactSubmits = FieldValue.increment(1);
	}

	await ref.set(updates, { merge: true });
}

export async function getAnalyticsDays(days = 30): Promise<AnalyticsDay[]> {
	const db = getAdminDb();
	if (!db) return [];

	const now = new Date();
	const keys: string[] = [];
	for (let i = days - 1; i >= 0; i--) {
		const d = new Date(now);
		d.setUTCDate(now.getUTCDate() - i);
		keys.push(d.toISOString().slice(0, 10));
	}

	const startKey = keys[0];
	const snap = await db
		.collection('analytics_daily')
		.where('date', '>=', startKey)
		.orderBy('date', 'asc')
		.get();

	const map = new Map<string, AnalyticsDay>();
	for (const doc of snap.docs) {
		const data = doc.data();
		map.set(doc.id, {
			date: doc.id,
			pageviews: Number(data.pageviews ?? 0),
			musicPlays: Number(data.musicPlays ?? 0),
			videoPlays: Number(data.videoPlays ?? 0),
			contactSubmits: Number(data.contactSubmits ?? 0),
			paths: (data.paths as Record<string, number>) ?? {},
			referrers: (data.referrers as Record<string, number>) ?? {},
			tracks: (data.tracks as Record<string, number>) ?? {}
		});
	}

	return keys.map(
		(date) =>
			map.get(date) ?? {
				date,
				pageviews: 0,
				musicPlays: 0,
				videoPlays: 0,
				contactSubmits: 0,
				paths: {},
				referrers: {},
				tracks: {}
			}
	);
}
