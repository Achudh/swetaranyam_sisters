<script lang="ts">
	import { ExternalLink, Eye, Music, PlayCircle, Mail } from "lucide-svelte";
	import type { PageData } from "./$types";

	export let data: PageData;

	$: maxDailyViews = Math.max(1, ...data.series.map((d) => d.pageviews));
	$: maxPathCount = Math.max(1, ...data.topPaths.map((p) => p.count));
	$: maxRefCount = Math.max(1, ...data.topReferrers.map((r) => r.count));
	$: maxTrackCount = Math.max(1, ...data.topTracks.map((t) => t.count));

	function formatPath(key: string): string {
		if (key === "home") return "/";
		return "/" + key.replace(/_/g, "/");
	}
</script>

<div class="space-y-8">
	<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
		<div>
			<h1 class="font-display text-3xl text-gold-200">Analytics</h1>
			<p class="text-sm text-amber-100/70 mt-1">
				Lightweight, privacy-friendly daily counters stored in Firestore (no cookies or PII).
			</p>
		</div>

		<div class="flex items-center gap-2">
			<a
				href="/admin/analytics?days=7"
				class="rounded-lg px-3 py-1.5 text-xs font-medium border {data.days === 7 ? 'bg-gold-600 text-maroon-950 border-gold-500' : 'bg-maroon-900 text-amber-100/80 border-maroon-700 hover:bg-maroon-800'}"
			>
				7 Days
			</a>
			<a
				href="/admin/analytics?days=30"
				class="rounded-lg px-3 py-1.5 text-xs font-medium border {data.days === 30 ? 'bg-gold-600 text-maroon-950 border-gold-500' : 'bg-maroon-900 text-amber-100/80 border-maroon-700 hover:bg-maroon-800'}"
			>
				30 Days
			</a>
			<a
				href="https://vercel.com/achudh-krishna-a-gs-projects/swetaranyam-sisters/analytics"
				target="_blank"
				rel="noopener noreferrer"
				class="inline-flex items-center gap-1.5 rounded-lg border border-gold-500/40 bg-maroon-800 px-3 py-1.5 text-xs font-medium text-gold-200 hover:bg-maroon-700"
			>
				<span>Vercel Analytics</span>
				<ExternalLink class="w-3.5 h-3.5" />
			</a>
		</div>
	</div>

	<!-- KPI Cards -->
	<div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
		<div class="rounded-2xl border border-maroon-800 bg-maroon-900/70 p-5">
			<div class="flex items-center justify-between text-amber-100/60 text-xs">
				<span>Page Views</span>
				<Eye class="w-4 h-4 text-gold-300" />
			</div>
			<p class="text-3xl font-bold text-gold-200 mt-2">{data.totals.pageviews.toLocaleString()}</p>
		</div>

		<div class="rounded-2xl border border-maroon-800 bg-maroon-900/70 p-5">
			<div class="flex items-center justify-between text-amber-100/60 text-xs">
				<span>Music Plays</span>
				<Music class="w-4 h-4 text-gold-300" />
			</div>
			<p class="text-3xl font-bold text-gold-200 mt-2">{data.totals.musicPlays.toLocaleString()}</p>
		</div>

		<div class="rounded-2xl border border-maroon-800 bg-maroon-900/70 p-5">
			<div class="flex items-center justify-between text-amber-100/60 text-xs">
				<span>Video Clicks</span>
				<PlayCircle class="w-4 h-4 text-gold-300" />
			</div>
			<p class="text-3xl font-bold text-gold-200 mt-2">{data.totals.videoPlays.toLocaleString()}</p>
		</div>

		<div class="rounded-2xl border border-maroon-800 bg-maroon-900/70 p-5">
			<div class="flex items-center justify-between text-amber-100/60 text-xs">
				<span>Contact Forms</span>
				<Mail class="w-4 h-4 text-gold-300" />
			</div>
			<p class="text-3xl font-bold text-gold-200 mt-2">{data.totals.contactSubmits.toLocaleString()}</p>
		</div>
	</div>

	<!-- Daily Page Views Bar Chart -->
	<div class="rounded-2xl border border-maroon-800 bg-maroon-900/70 p-6">
		<h2 class="font-display text-lg text-gold-200 mb-4">Daily Page Views (Last {data.days} Days)</h2>
		{#if data.series.length === 0}
			<p class="text-sm text-amber-100/55 py-8 text-center">No analytics data recorded yet.</p>
		{:else}
			<div class="h-48 flex items-end gap-1">
				{#each data.series as day}
					{@const pct = Math.round((day.pageviews / maxDailyViews) * 100)}
					<div class="flex-1 flex flex-col items-center justify-end h-full group relative">
						<div
							class="w-full rounded-t bg-gold-500/80 hover:bg-gold-400 transition-colors min-h-[2px]"
							style="height: {Math.max(day.pageviews > 0 ? 4 : 1, pct)}%;"
							title="{day.date}: {day.pageviews} views"
						></div>
					</div>
				{/each}
			</div>
			<div class="flex justify-between text-[11px] text-amber-100/50 mt-2">
				<span>{data.series[0]?.date}</span>
				<span>{data.series[data.series.length - 1]?.date}</span>
			</div>
		{/if}
	</div>

	<!-- Breakdowns -->
	<div class="grid md:grid-cols-3 gap-5">
		<div class="rounded-2xl border border-maroon-800 bg-maroon-900/70 p-5 space-y-3">
			<h3 class="font-display text-base text-gold-200">Top Pages</h3>
			{#if data.topPaths.length === 0}
				<p class="text-xs text-amber-100/50">No data yet.</p>
			{:else}
				<div class="space-y-2.5">
					{#each data.topPaths as item}
						<div class="space-y-1">
							<div class="flex justify-between text-xs">
								<span class="text-amber-50/90 truncate">{formatPath(item.name)}</span>
								<span class="text-gold-300 font-medium">{item.count}</span>
							</div>
							<div class="h-1.5 rounded-full bg-maroon-950 overflow-hidden">
								<div class="h-full bg-gold-500/80 rounded-full" style="width: {(item.count / maxPathCount) * 100}%"></div>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>

		<div class="rounded-2xl border border-maroon-800 bg-maroon-900/70 p-5 space-y-3">
			<h3 class="font-display text-base text-gold-200">Top Referrers</h3>
			{#if data.topReferrers.length === 0}
				<p class="text-xs text-amber-100/50">No external referrers yet.</p>
			{:else}
				<div class="space-y-2.5">
					{#each data.topReferrers as item}
						<div class="space-y-1">
							<div class="flex justify-between text-xs">
								<span class="text-amber-50/90 truncate">{item.name.replace(/_/g, ".")}</span>
								<span class="text-gold-300 font-medium">{item.count}</span>
							</div>
							<div class="h-1.5 rounded-full bg-maroon-950 overflow-hidden">
								<div class="h-full bg-gold-500/80 rounded-full" style="width: {(item.count / maxRefCount) * 100}%"></div>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>

		<div class="rounded-2xl border border-maroon-800 bg-maroon-900/70 p-5 space-y-3">
			<h3 class="font-display text-base text-gold-200">Top Tracks Played</h3>
			{#if data.topTracks.length === 0}
				<p class="text-xs text-amber-100/50">No music plays yet.</p>
			{:else}
				<div class="space-y-2.5">
					{#each data.topTracks as item}
						<div class="space-y-1">
							<div class="flex justify-between text-xs">
								<span class="text-amber-50/90 truncate">{item.name.replace(/_/g, " ")}</span>
								<span class="text-gold-300 font-medium">{item.count}</span>
							</div>
							<div class="h-1.5 rounded-full bg-maroon-950 overflow-hidden">
								<div class="h-full bg-gold-500/80 rounded-full" style="width: {(item.count / maxTrackCount) * 100}%"></div>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>
	</div>
</div>
