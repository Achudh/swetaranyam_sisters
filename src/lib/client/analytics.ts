export type AnalyticsEventType = 'pageview' | 'music_play' | 'video_play';

export function trackEvent(
	type: AnalyticsEventType,
	payload: { path?: string; label?: string; referrer?: string } = {}
): void {
	if (typeof window === 'undefined') return;
	// Skip admin routes and localhost dev noise
	if (payload.path?.startsWith('/admin')) return;

	const body = JSON.stringify({
		type,
		path: payload.path ?? window.location.pathname,
		label: payload.label ?? '',
		referrer: payload.referrer ?? (type === 'pageview' ? document.referrer : '')
	});

	try {
		if (navigator.sendBeacon) {
			const blob = new Blob([body], { type: 'application/json' });
			navigator.sendBeacon('/api/analytics/track', blob);
			return;
		}
		void fetch('/api/analytics/track', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body,
			keepalive: true
		});
	} catch {
		// Analytics must never interrupt UX
	}
}
