<script lang="ts">
	import { onMount } from "svelte";
	import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Loader2, X } from "lucide-svelte";
	import ImageUploadField from "$lib/components/admin/ImageUploadField.svelte";
	import type { GalleryImage } from "$lib/types";

	let items: GalleryImage[] = [];
	let loading = true;
	let saving = false;
	let error = "";
	let msg = "";
	let editingId: string | null = null;
	let showForm = false;

	let title = "";
	let alt = "";
	let src = "";
	let thumb = "";
	let order = 0;

	async function loadItems() {
		loading = true;
		error = "";
		try {
			const res = await fetch("/api/admin/cms/gallery");
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || "Failed to load gallery.");
			items = ((json.items ?? []) as GalleryImage[]).sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
		} catch (err) {
			error = err instanceof Error ? err.message : "Failed to load gallery.";
		} finally {
			loading = false;
		}
	}

	onMount(loadItems);

	function openNew() {
		editingId = null;
		title = "";
		alt = "";
		src = "";
		thumb = "";
		order = items.length;
		showForm = true;
		msg = "";
		error = "";
	}

	function openEdit(item: GalleryImage) {
		editingId = item.id;
		title = item.title ?? "";
		alt = item.alt ?? "";
		src = item.src ?? "";
		thumb = item.thumb ?? "";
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
		const payload = {
			title: title.trim(),
			alt: alt.trim() || title.trim(),
			src: src.trim(),
			thumb: thumb.trim() || src.trim(),
			order: Number(order) || 0,
		};
		try {
			const url = editingId ? `/api/admin/cms/gallery/${editingId}` : "/api/admin/cms/gallery";
			const res = await fetch(url, {
				method: editingId ? "PUT" : "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || "Save failed.");
			showForm = false;
			msg = editingId ? "Photo updated." : "Photo added to gallery.";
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
		const a = items[index];
		const b = items[target];
		await Promise.all([
			fetch(`/api/admin/cms/gallery/${a.id}`, {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ order: target }),
			}),
			fetch(`/api/admin/cms/gallery/${b.id}`, {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ order: index }),
			}),
		]);
		await loadItems();
	}

	async function handleDelete(item: GalleryImage) {
		if (!confirm(`Delete "${item.title}" from the gallery?`)) return;
		const res = await fetch(`/api/admin/cms/gallery/${item.id}`, { method: "DELETE" });
		if (res.ok) {
			msg = "Photo deleted.";
			await loadItems();
		}
	}
</script>

<div class="space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<h1 class="font-display text-3xl text-gold-200">Gallery</h1>
			<p class="text-sm text-amber-100/70 mt-1">Upload WebP photos with automatic 640px thumbnails and reorder display sequence.</p>
		</div>
		<button type="button" on:click={openNew} class="inline-flex items-center gap-2 rounded-xl bg-gold-600 text-maroon-950 font-semibold px-4 py-2.5 text-sm hover:bg-gold-500">
			<Plus class="w-4 h-4" />
			<span>Add Photo</span>
		</button>
	</div>

	{#if msg}<div class="rounded-lg border border-green-500/40 bg-green-950/40 p-3 text-sm text-green-200">{msg}</div>{/if}
	{#if error}<div class="rounded-lg border border-red-500/40 bg-red-950/40 p-3 text-sm text-red-200">{error}</div>{/if}

	{#if showForm}
		<form on:submit|preventDefault={handleSave} class="rounded-2xl border border-gold-500/40 bg-maroon-900/90 p-6 space-y-4">
			<div class="flex items-center justify-between">
				<h2 class="font-display text-xl text-gold-200">{editingId ? "Edit Photo" : "Add Gallery Photo"}</h2>
				<button type="button" on:click={() => (showForm = false)} class="text-amber-100/60 hover:text-gold-200"><X class="w-5 h-5" /></button>
			</div>

			<ImageUploadField label="Gallery Image *" bind:value={src} bind:thumbValue={thumb} folder="gallery" maxWidth={1400} generateThumb={true} />

			<div class="grid sm:grid-cols-3 gap-4">
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Title *</label>
					<input required bind:value={title} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Alt Text</label>
					<input bind:value={alt} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Display Order</label>
					<input type="number" bind:value={order} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
			</div>

			<div class="flex gap-3 pt-2">
				<button type="submit" disabled={saving} class="inline-flex items-center gap-2 rounded-xl bg-gold-600 text-maroon-950 font-semibold px-5 py-2 text-sm hover:bg-gold-500 disabled:opacity-60">
					{#if saving}<Loader2 class="w-4 h-4 animate-spin" />{/if}
					<span>{editingId ? "Update Photo" : "Save Photo"}</span>
				</button>
				<button type="button" on:click={() => (showForm = false)} class="rounded-xl border border-maroon-700 px-4 py-2 text-sm text-amber-100/80 hover:bg-maroon-800">Cancel</button>
			</div>
		</form>
	{/if}

	{#if loading}
		<div class="flex items-center gap-2 text-amber-100/70 py-10 justify-center"><Loader2 class="w-5 h-5 animate-spin" /><span>Loading...</span></div>
	{:else if items.length === 0}
		<div class="rounded-2xl border border-maroon-800 bg-maroon-900/50 p-10 text-center text-sm text-amber-100/60">No gallery photos yet.</div>
	{:else}
		<div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
			{#each items as item, idx (item.id)}
				<div class="rounded-2xl border border-maroon-800 bg-maroon-900/70 overflow-hidden flex flex-col">
					<img src={item.thumb || item.src} alt={item.alt} class="w-full h-44 object-cover bg-maroon-950" />
					<div class="p-4 flex-1 flex flex-col justify-between gap-3">
						<div>
							<p class="font-semibold text-sm text-amber-50 truncate">{item.title}</p>
							<p class="text-[11px] text-amber-100/50 truncate">Order: {item.order ?? idx}</p>
						</div>
						<div class="flex items-center justify-between gap-2">
							<div class="flex gap-1">
								<button type="button" disabled={idx === 0} on:click={() => moveItem(idx, -1)} class="rounded border border-maroon-700 p-1.5 text-amber-100/70 hover:bg-maroon-800 disabled:opacity-30" aria-label="Move up"><ArrowUp class="w-3.5 h-3.5" /></button>
								<button type="button" disabled={idx === items.length - 1} on:click={() => moveItem(idx, 1)} class="rounded border border-maroon-700 p-1.5 text-amber-100/70 hover:bg-maroon-800 disabled:opacity-30" aria-label="Move down"><ArrowDown class="w-3.5 h-3.5" /></button>
							</div>
							<div class="flex gap-1.5">
								<button type="button" on:click={() => openEdit(item)} class="rounded-lg border border-maroon-700 px-2.5 py-1 text-xs text-gold-200 hover:bg-maroon-800"><Pencil class="w-3.5 h-3.5" /></button>
								<button type="button" on:click={() => handleDelete(item)} class="rounded-lg border border-red-500/30 px-2.5 py-1 text-xs text-red-200 hover:bg-red-900/40"><Trash2 class="w-3.5 h-3.5" /></button>
							</div>
						</div>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>
