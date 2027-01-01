<script lang="ts">
	import { onMount } from "svelte";
	import { Save, Plus, Trash2, Loader2 } from "lucide-svelte";
	import ImageUploadField from "$lib/components/admin/ImageUploadField.svelte";
	import { defaultAboutContent } from "$lib/data/defaults";
	import type { AboutContent } from "$lib/types";

	let about: AboutContent = structuredClone(defaultAboutContent);
	let loading = true;
	let saving = false;
	let msg = "";
	let error = "";

	onMount(async () => {
		try {
			const res = await fetch("/api/admin/cms/about");
			const json = await res.json();
			if (res.ok && json.about) {
				about = json.about;
			}
		} catch (err) {
			error = err instanceof Error ? err.message : "Failed to load About content.";
		} finally {
			loading = false;
		}
	});

	async function handleSave() {
		saving = true;
		msg = "";
		error = "";
		try {
			const res = await fetch("/api/admin/cms/about", {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(about),
			});
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || "Save failed.");
			msg = "About page saved.";
		} catch (err) {
			error = err instanceof Error ? err.message : "Save failed.";
		} finally {
			saving = false;
		}
	}
</script>

<div class="space-y-6 max-w-4xl">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<h1 class="font-display text-3xl text-gold-200">About Page</h1>
			<p class="text-sm text-amber-100/70 mt-1">Edit biography, training timeline, performance experience, and research summary.</p>
		</div>
		<button type="button" disabled={saving || loading} on:click={handleSave} class="inline-flex items-center gap-2 rounded-xl bg-gold-600 text-maroon-950 font-semibold px-5 py-2.5 text-sm hover:bg-gold-500 disabled:opacity-60">
			{#if saving}<Loader2 class="w-4 h-4 animate-spin" />{:else}<Save class="w-4 h-4" />{/if}
			<span>Save About Page</span>
		</button>
	</div>

	{#if msg}<div class="rounded-lg border border-green-500/40 bg-green-950/40 p-3 text-sm text-green-200">{msg}</div>{/if}
	{#if error}<div class="rounded-lg border border-red-500/40 bg-red-950/40 p-3 text-sm text-red-200">{error}</div>{/if}

	{#if loading}
		<div class="flex items-center gap-2 text-amber-100/70 py-10"><Loader2 class="w-5 h-5 animate-spin" /><span>Loading...</span></div>
	{:else}
		<form on:submit|preventDefault={handleSave} class="space-y-6">
			<section class="rounded-2xl border border-maroon-800 bg-maroon-900/70 p-6 space-y-4">
				<h2 class="font-display text-lg text-gold-200">Hero Header</h2>
				<div class="grid sm:grid-cols-2 gap-4">
					<div>
						<label class="block text-xs font-medium text-gold-200 mb-1">Hero Title</label>
						<input bind:value={about.heroTitle} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
					</div>
					<div>
						<label class="block text-xs font-medium text-gold-200 mb-1">Hero Subtitle</label>
						<input bind:value={about.heroSubtitle} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
					</div>
				</div>
				<ImageUploadField label="Hero Background Image" bind:value={about.heroImage} folder="about" maxWidth={1920} />
			</section>

			<section class="rounded-2xl border border-maroon-800 bg-maroon-900/70 p-6 space-y-4">
				<div class="flex items-center justify-between">
					<h2 class="font-display text-lg text-gold-200">Musical Training Timeline</h2>
					<button type="button" on:click={() => (about.trainingItems = [...about.trainingItems, { title: "", body: "" }])} class="inline-flex items-center gap-1 rounded-lg border border-gold-500/40 px-2.5 py-1 text-xs text-gold-200 hover:bg-maroon-800"><Plus class="w-3.5 h-3.5" />Add Item</button>
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Section Title</label>
					<input bind:value={about.trainingTitle} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
				{#each about.trainingItems as item, idx}
					<div class="rounded-xl bg-maroon-950/60 border border-maroon-800 p-4 space-y-2">
						<div class="flex gap-2">
							<input bind:value={item.title} placeholder="Milestone title" class="flex-1 rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-1.5 text-sm text-amber-50" />
							<button type="button" on:click={() => (about.trainingItems = about.trainingItems.filter((_, i) => i !== idx))} class="rounded border border-red-500/30 p-1.5 text-red-200 hover:bg-red-900/40"><Trash2 class="w-3.5 h-3.5" /></button>
						</div>
						<textarea rows="2" bind:value={item.body} placeholder="Description" class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-1.5 text-sm text-amber-50"></textarea>
					</div>
				{/each}
			</section>

			<section class="rounded-2xl border border-maroon-800 bg-maroon-900/70 p-6 space-y-4">
				<div class="flex items-center justify-between">
					<h2 class="font-display text-lg text-gold-200">Specialized Training Highlights</h2>
					<button type="button" on:click={() => (about.rareItems = [...about.rareItems, { text: "" }])} class="inline-flex items-center gap-1 rounded-lg border border-gold-500/40 px-2.5 py-1 text-xs text-gold-200 hover:bg-maroon-800"><Plus class="w-3.5 h-3.5" />Add Bullet</button>
				</div>
				<input bind:value={about.rareTitle} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				{#each about.rareItems as item, idx}
					<div class="flex gap-2">
						<input bind:value={item.text} class="flex-1 rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-1.5 text-sm text-amber-50" />
						<button type="button" on:click={() => (about.rareItems = about.rareItems.filter((_, i) => i !== idx))} class="rounded border border-red-500/30 p-1.5 text-red-200 hover:bg-red-900/40"><Trash2 class="w-3.5 h-3.5" /></button>
					</div>
				{/each}
			</section>

			<section class="rounded-2xl border border-maroon-800 bg-maroon-900/70 p-6 space-y-4">
				<h2 class="font-display text-lg text-gold-200">Performance Experience</h2>
				<div class="grid sm:grid-cols-2 gap-4">
					<input bind:value={about.experienceTitle} placeholder="Section Title" class="rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
					<input bind:value={about.experienceSubtitle} placeholder="Subtitle" class="rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
				<div class="grid sm:grid-cols-2 gap-4">
					<div class="space-y-2">
						<input bind:value={about.nationalTitle} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
						<textarea rows="2" bind:value={about.nationalIntro} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50"></textarea>
						<textarea rows="2" bind:value={about.nationalVenues} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50"></textarea>
					</div>
					<div class="space-y-2">
						<input bind:value={about.internationalTitle} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
						<textarea rows="4" bind:value={about.internationalBody} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50"></textarea>
					</div>
				</div>
			</section>

			<section class="rounded-2xl border border-maroon-800 bg-maroon-900/70 p-6 space-y-4">
				<h2 class="font-display text-lg text-gold-200">Academic, Teaching, Research &amp; CTA</h2>
				<div class="grid sm:grid-cols-2 gap-4">
					<div class="space-y-2">
						<label class="text-xs text-gold-200">Teaching Card Title</label>
						<input bind:value={about.teachingCardTitle} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
						<textarea rows="2" bind:value={about.teachingCardBody} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50"></textarea>
					</div>
					<div class="space-y-2">
						<label class="text-xs text-gold-200">CTA Section Title</label>
						<input bind:value={about.ctaTitle} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
						<textarea rows="2" bind:value={about.ctaBody} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50"></textarea>
					</div>
				</div>
				<div class="grid sm:grid-cols-2 gap-4">
					<div class="space-y-2">
						<label class="text-xs text-gold-200">Rāga Research Card</label>
						<input bind:value={about.ragaCardTitle} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
						<textarea rows="2" bind:value={about.ragaCardBody} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50"></textarea>
					</div>
					<div class="space-y-2">
						<label class="text-xs text-gold-200">Composer Research Card</label>
						<input bind:value={about.composerCardTitle} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
						<textarea rows="2" bind:value={about.composerCardBody} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50"></textarea>
					</div>
				</div>
			</section>

			<div class="flex justify-end">
				<button type="submit" disabled={saving} class="inline-flex items-center gap-2 rounded-xl bg-gold-600 text-maroon-950 font-semibold px-6 py-2.5 text-sm hover:bg-gold-500 disabled:opacity-60">
					{#if saving}<Loader2 class="w-4 h-4 animate-spin" />{:else}<Save class="w-4 h-4" />{/if}
					<span>Save About Page</span>
				</button>
			</div>
		</form>
	{/if}
</div>
