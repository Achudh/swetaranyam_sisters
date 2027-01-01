<script lang="ts">
	import { invalidateAll } from "$app/navigation";
	import {
		Calendar,
		Image as ImageIcon,
		Film,
		Layers,
		UserRound,
		GraduationCap,
		BookOpen,
		MessageSquareQuote,
		Mail,
		BarChart3,
		Database,
		Loader2,
	} from "lucide-svelte";
	import type { LayoutData } from "./$types";

	export let data: LayoutData;

	let seeding = false;
	let seedMsg = "";
	let seedError = "";

	$: c = data.counts ?? {
		performances: 0,
		gallery: 0,
		media: 0,
		hero: 0,
		about: 0,
		teaching: 0,
		research: 0,
		testimonials: 0,
		contactsNew: 0,
		contactsTotal: 0,
	};

	$: cmsCards = [
		{ href: "/admin/performances", title: "Performances", count: `${c.performances} items`, icon: Calendar },
		{ href: "/admin/gallery", title: "Gallery", count: `${c.gallery} photos`, icon: ImageIcon },
		{ href: "/admin/media", title: "Media & Albums", count: `${c.media} items`, icon: Film },
		{ href: "/admin/hero", title: "Hero Images", count: `${c.hero} slides`, icon: Layers },
		{ href: "/admin/about", title: "About", count: c.about ? "Stored in DB" : "Using default", icon: UserRound },
		{ href: "/admin/teaching", title: "Teaching", count: `${c.teaching} programs`, icon: GraduationCap },
		{ href: "/admin/research", title: "Research", count: `${c.research} works`, icon: BookOpen },
		{ href: "/admin/testimonials", title: "Testimonials", count: `${c.testimonials} quotes`, icon: MessageSquareQuote },
	];

	async function handleSeed() {
		seeding = true;
		seedMsg = "";
		seedError = "";
		try {
			const res = await fetch("/api/admin/seed", { method: "POST" });
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || "Seed failed.");
			const total = Object.values(json.seeded as Record<string, number>).reduce((a, b) => a + b, 0);
			seedMsg =
				total > 0
					? `Seeded ${total} default records into empty Firestore collections.`
					: "All collections already contain data — nothing overwritten.";
			await invalidateAll();
		} catch (err) {
			seedError = err instanceof Error ? err.message : "Seed failed.";
		} finally {
			seeding = false;
		}
	}
</script>

<div class="space-y-8">
	<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
		<div>
			<h1 class="font-display text-3xl text-gold-200">Dashboard</h1>
			<p class="text-sm text-amber-100/70 mt-1">
				Manage Swetaranyam Sisters content, contact inquiries, and traffic.
			</p>
		</div>

		<button
			type="button"
			disabled={seeding || !data.isAdminConfigured}
			on:click={handleSeed}
			class="inline-flex items-center gap-2 rounded-xl border border-gold-500/50 bg-maroon-800 px-4 py-2.5 text-sm font-medium text-gold-200 hover:bg-maroon-700 disabled:opacity-50 transition-colors"
		>
			{#if seeding}
				<Loader2 class="w-4 h-4 animate-spin" />
			{:else}
				<Database class="w-4 h-4" />
			{/if}
			<span>Seed Defaults to Firestore</span>
		</button>
	</div>

	{#if seedMsg}
		<div class="rounded-lg border border-green-500/40 bg-green-950/40 p-3 text-sm text-green-200">
			{seedMsg}
		</div>
	{/if}
	{#if seedError}
		<div class="rounded-lg border border-red-500/40 bg-red-950/40 p-3 text-sm text-red-200">
			{seedError}
		</div>
	{/if}

	<!-- Quick Summary Cards -->
	<div class="grid sm:grid-cols-2 gap-4">
		<a
			href="/admin/contacts"
			class="rounded-2xl border border-maroon-800 bg-maroon-900/70 p-6 hover:border-gold-500/50 transition-colors flex items-center justify-between"
		>
			<div>
				<p class="text-xs uppercase tracking-wider text-amber-100/55">Contact Inquiries</p>
				<p class="text-3xl font-bold text-gold-200 mt-1">{c.contactsNew} <span class="text-sm font-normal text-amber-100/60">new / {c.contactsTotal} total</span></p>
			</div>
			<div class="w-12 h-12 rounded-xl bg-gold-600/20 flex items-center justify-center">
				<Mail class="w-6 h-6 text-gold-300" />
			</div>
		</a>

		<a
			href="/admin/analytics"
			class="rounded-2xl border border-maroon-800 bg-maroon-900/70 p-6 hover:border-gold-500/50 transition-colors flex items-center justify-between"
		>
			<div>
				<p class="text-xs uppercase tracking-wider text-amber-100/55">Analytics</p>
				<p class="text-lg font-semibold text-gold-200 mt-1">View lightweight stats &amp; Vercel link →</p>
			</div>
			<div class="w-12 h-12 rounded-xl bg-gold-600/20 flex items-center justify-center">
				<BarChart3 class="w-6 h-6 text-gold-300" />
			</div>
		</a>
	</div>

	<!-- CMS Sections in requested order -->
	<div>
		<h2 class="font-display text-xl text-gold-200 mb-4">Website Content Sections</h2>
		<div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
			{#each cmsCards as card, idx}
				<a
					href={card.href}
					class="rounded-2xl border border-maroon-800 bg-maroon-900/70 p-5 hover:border-gold-500/60 hover:bg-maroon-800/70 transition-colors space-y-3"
				>
					<div class="flex items-center justify-between">
						<div class="w-10 h-10 rounded-lg bg-maroon-800 flex items-center justify-center">
							<svelte:component this={card.icon} class="w-5 h-5 text-gold-300" />
						</div>
						<span class="text-xs text-amber-100/40">#{idx + 1}</span>
					</div>
					<div>
						<h3 class="font-semibold text-amber-50">{card.title}</h3>
						<p class="text-xs text-amber-100/60 mt-0.5">{card.count}</p>
					</div>
				</a>
			{/each}
		</div>
	</div>
</div>
