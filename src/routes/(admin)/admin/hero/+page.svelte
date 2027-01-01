<script lang="ts">
	import { onMount } from "svelte";
	import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Loader2, X } from "lucide-svelte";
	import ImageUploadField from "$lib/components/admin/ImageUploadField.svelte";
	import type { HeroSlide } from "$lib/types";

	let items: HeroSlide[] = [];
	let loading = true;
	let saving = false;
	let error = "";
	let msg = "";
	let editingId: string | null = null;
	let showForm = false;

	let src = "";
	let alt = "";
	let order = 0;

	async function loadItems() {
		loading = true;
		error = "";
		try {
			const res = await fetch("/api/admin/cms/hero");
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || "Failed to load hero slides.");
			items = ((json.items ?? []) as HeroSlide[]).sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
		} catch (err) {
			error = err instanceof Error ? err.message : "Failed to load hero slides.";
		} finally {
			loading = false;
		}
	}

	onMount(loadItems);

	function openNew() {
		editingId = null;
		src = "";
		alt = "";
		order = items.length;
		showForm = true;
		msg = "";
		error = "";
	}

	function openEdit(item: HeroSlide) {
		editingId = item.id;
		src = item.src ?? "";
		alt = item.alt ?? "";
		order = item.order ?? 0;
		showForm = true;
		msg = "";
		error = "";
	}

	async function handleSave() {
		if (!src.trim()) {
			error = "Please upload or provide an image URL.";
			return;
		}
		saving = true;
		error = "";
		msg = "";
		try {
			const url = editingId ? `/api/admin/cms/hero/${editingId}` : "/api/admin/cms/hero";
			const res = await fetch(url, {
				method: editingId ? "PUT" : "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ src: src.trim(), alt: alt.trim(), order: Number(order) || 0 }),
			});
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || "Save failed.");
			showForm = false;
			msg = editingId ? "Hero slide updated." : "Hero slide added.";
			await loadItems();
		} catch (err) {
			error = err instanceof Error ? err.message : "Save failed.";
		} finally {
			saving = false;
		}
	}

	async function moveItem(index: number, delta: number) {
		const target = index + delta;
		if (target < 0 || target >= items.length) return;
		await Promise.all([
			fetch(`/api/admin/cms/hero/${items[index].id}`, {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ order: target }),
			}),
			fetch(`/api/admin/cms/hero/${items[target].id}`, {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ order: index }),
			}),
		]);
		await loadItems();
	}

	async function handleDelete(item: HeroSlide) {
		if (!confirm("Delete this hero slide?")) return;
		const res = await fetch(`/api/admin/cms/hero/${item.id}`, { method: "DELETE" });
		if (res.ok) {
			msg = "Hero slide deleted.";
			await loadItems();
		}
	}
</script>

<div class="space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<h1 class="font-display text-3xl text-gold-200">Hero Images</h1>
			<p class="text-sm text-amber-100/70 mt-1">Manage and reorder the home page hero carousel slides (1920px WebP max).</p>
		</div>
		<button type="button" on:click={openNew} class="inline-flex items-center gap-2 rounded-xl bg-gold-600 text-maroon-950 font-semibold px-4 py-2.5 text-sm hover:bg-gold-500">
			<Plus class="w-4 h-4" />
			<span>Add Slide</span>
		</button>
	</div>

	{#if msg}<div class="rounded-lg border border-green-500/40 bg-green-950/40 p-3 text-sm text-green-200">{msg}</div>{/if}
	{#if error}<div class="rounded-lg border border-red-500/40 bg-red-950/40 p-3 text-sm text-red-200">{error}</div>{/if}

	{#if showForm}
		<form on:submit|preventDefault={handleSave} class="rounded-2xl border border-gold-500/40 bg-maroon-900/90 p-6 space-y-4">
			<div class="flex items-center justify-between">
				<h2 class="font-display text-xl text-gold-200">{editingId ? "Edit Slide" : "New Hero Slide"}</h2>
				<button type="button" on:click={() => (showForm = false)} class="text-amber-100/60 hover:text-gold-200"><X class="w-5 h-5" /></button>
			</div>

			<ImageUploadField label="Hero Slide Image *" bind:value={src} folder="hero" maxWidth={1920} />

			<div class="grid sm:grid-cols-2 gap-4">
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Alt Text</label>
					<input bind:value={alt} placeholder="Swetaranyam Sisters performing live" class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Order</label>
					<input type="number" bind:value={order} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
			</div>

			<div class="flex gap-3 pt-2">
				<button type="submit" disabled={saving} class="inline-flex items-center gap-2 rounded-xl bg-gold-600 text-maroon-950 font-semibold px-5 py-2 text-sm hover:bg-gold-500 disabled:opacity-60">
					{#if saving}<Loader2 class="w-4 h-4 animate-spin" />{/if}
					<span>{editingId ? "Update Slide" : "Save Slide"}</span>
				</button>
				<button type="button" on:click={() => (showForm = false)} class="rounded-xl border border-maroon-700 px-4 py-2 text-sm text-amber-100/80 hover:bg-maroon-800">Cancel</button>
			</div>
		</form>
	{/if}

	{#if loading}
		<div class="flex items-center gap-2 text-amber-100/70 py-10 justify-center"><Loader2 class="w-5 h-5 animate-spin" /><span>Loading...</span></div>
	{:else if items.length === 0}
		<div class="rounded-2xl border border-maroon-800 bg-maroon-900/50 p-10 text-center text-sm text-amber-100/60">No hero slides yet.</div>
	{:else}
		<div class="grid sm:grid-cols-2 gap-4">
			{#each items as item, idx (item.id)}
				<div class="rounded-2xl border border-maroon-800 bg-maroon-900/70 overflow-hidden">
					<img src={item.src} alt={item.alt} class="w-full h-48 object-cover bg-maroon-950" style="object-position: center 20%;" />
					<div class="p-4 flex items-center justify-between gap-2">
						<div class="min-w-0">
							<p class="text-sm font-medium text-amber-50 truncate">Slide #{idx + 1}</p>
							<p class="text-xs text-amber-100/55 truncate">{item.alt || item.src}</p>
						</div>
						<div class="flex items-center gap-1.5 shrink-0">
							<button type="button" disabled={idx === 0} on:click={() => moveItem(idx, -1)} class="rounded border border-maroon-700 p-1.5 text-amber-100/70 hover:bg-maroon-800 disabled:opacity-30" aria-label="Move up"><ArrowUp class="w-3.5 h-3.5" /></button>
							<button type="button" disabled={idx === items.length - 1} on:click={() => moveItem(idx, 1)} class="rounded border border-maroon-700 p-1.5 text-amber-100/70 hover:bg-maroon-800 disabled:opacity-30" aria-label="Move down"><ArrowDown class="w-3.5 h-3.5" /></button>
							<button type="button" on:click={() => openEdit(item)} class="rounded border border-maroon-700 p-1.5 text-gold-200 hover:bg-maroon-800"><Pencil class="w-3.5 h-3.5" /></button>
							<button type="button" on:click={() => handleDelete(item)} class="rounded border border-red-500/30 p-1.5 text-red-200 hover:bg-red-900/40"><Trash2 class="w-3.5 h-3.5" /></button>
						</div>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>
