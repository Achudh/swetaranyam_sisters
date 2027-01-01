<script lang="ts">
	import { onMount } from "svelte";
	import { Plus, Pencil, Trash2, Loader2, X } from "lucide-svelte";
	import ImageUploadField from "$lib/components/admin/ImageUploadField.svelte";
	import type { Album, MediaItem } from "$lib/types";

	let items: (MediaItem | Album)[] = [];
	let loading = true;
	let saving = false;
	let error = "";
	let msg = "";
	let editingId: string | null = null;
	let showForm = false;

	let title = "";
	let type: MediaItem["type"] = "video";
	let description = "";
	let thumbnail = "";
	let url = "";
	let platform = "";
	let releaseDate = "";
	let credits = "";
	let tagsText = "";
	// Album-only fields
	let label = "";
	let format = "";
	let buyUrl = "";
	let listenUrl = "";
	let tracklistText = "";

	async function loadItems() {
		loading = true;
		error = "";
		try {
			const res = await fetch("/api/admin/cms/media");
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || "Failed to load media.");
			items = ((json.items ?? []) as (MediaItem | Album)[]).sort(
				(a, b) => new Date(b.releaseDate || 0).getTime() - new Date(a.releaseDate || 0).getTime()
			);
		} catch (err) {
			error = err instanceof Error ? err.message : "Failed to load media.";
		} finally {
			loading = false;
		}
	}

	onMount(loadItems);

	function openNew() {
		editingId = null;
		title = "";
		type = "video";
		description = "";
		thumbnail = "";
		url = "";
		platform = "";
		releaseDate = new Date().toISOString().slice(0, 10);
		credits = "";
		tagsText = "";
		label = "";
		format = "Digital/CD";
		buyUrl = "";
		listenUrl = "";
		tracklistText = "";
		showForm = true;
		msg = "";
		error = "";
	}

	function openEdit(item: MediaItem | Album) {
		editingId = item.id;
		title = item.title ?? "";
		type = item.type ?? "video";
		description = item.description ?? "";
		thumbnail = item.thumbnail ?? "";
		url = item.url ?? "";
		platform = item.platform ?? "";
		releaseDate = item.releaseDate ? item.releaseDate.slice(0, 10) : "";
		credits = item.credits ?? "";
		tagsText = (item.tags ?? []).join(", ");
		if (item.type === "album") {
			const a = item as Album;
			label = a.label ?? "";
			format = a.format ?? "";
			buyUrl = a.buyUrl ?? "";
			listenUrl = a.listenUrl ?? "";
			tracklistText = (a.tracklist ?? [])
				.map((t) => `${t.title} | ${t.duration} | ${t.Raga} | ${t.composer}`)
				.join("\n");
		} else {
			label = format = buyUrl = listenUrl = tracklistText = "";
		}
		showForm = true;
		msg = "";
		error = "";
	}

	async function handleSave() {
		saving = true;
		error = "";
		msg = "";

		const payload: Record<string, unknown> = {
			title: title.trim(),
			type,
			description: description.trim(),
			thumbnail: thumbnail.trim(),
			url: url.trim(),
			platform: platform.trim(),
			releaseDate: releaseDate || new Date().toISOString().slice(0, 10),
			credits: credits.trim(),
			tags: tagsText.split(",").map((s) => s.trim()).filter(Boolean),
		};

		if (type === "album") {
			payload.label = label.trim();
			payload.format = format.trim();
			payload.buyUrl = buyUrl.trim();
			payload.listenUrl = listenUrl.trim();
			payload.tracklist = tracklistText
				.split("\n")
				.map((line) => line.trim())
				.filter(Boolean)
				.map((line) => {
					const [t = "", duration = "", Raga = "", composer = ""] = line.split("|").map((p) => p.trim());
					return { title: t, duration, Raga, composer };
				});
		}

		try {
			const apiUrl = editingId ? `/api/admin/cms/media/${editingId}` : "/api/admin/cms/media";
			const res = await fetch(apiUrl, {
				method: editingId ? "PUT" : "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || "Save failed.");
			showForm = false;
			msg = editingId ? "Media item updated." : "Media item added.";
			await loadItems();
		} catch (err) {
			error = err instanceof Error ? err.message : "Save failed.";
		} finally {
			saving = false;
		}
	}

	async function handleDelete(item: MediaItem | Album) {
		if (!confirm(`Delete "${item.title}"?`)) return;
		const res = await fetch(`/api/admin/cms/media/${item.id}`, { method: "DELETE" });
		if (res.ok) {
			msg = "Media item deleted.";
			await loadItems();
		}
	}
</script>

<div class="space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<h1 class="font-display text-3xl text-gold-200">Media &amp; Albums</h1>
			<p class="text-sm text-amber-100/70 mt-1">Manage videos, interviews, articles, audio releases, and full albums.</p>
		</div>
		<button type="button" on:click={openNew} class="inline-flex items-center gap-2 rounded-xl bg-gold-600 text-maroon-950 font-semibold px-4 py-2.5 text-sm hover:bg-gold-500">
			<Plus class="w-4 h-4" />
			<span>Add Media / Album</span>
		</button>
	</div>

	{#if msg}<div class="rounded-lg border border-green-500/40 bg-green-950/40 p-3 text-sm text-green-200">{msg}</div>{/if}
	{#if error}<div class="rounded-lg border border-red-500/40 bg-red-950/40 p-3 text-sm text-red-200">{error}</div>{/if}

	{#if showForm}
		<form on:submit|preventDefault={handleSave} class="rounded-2xl border border-gold-500/40 bg-maroon-900/90 p-6 space-y-4">
			<div class="flex items-center justify-between">
				<h2 class="font-display text-xl text-gold-200">{editingId ? "Edit Media / Album" : "New Media / Album"}</h2>
				<button type="button" on:click={() => (showForm = false)} class="text-amber-100/60 hover:text-gold-200"><X class="w-5 h-5" /></button>
			</div>

			<div class="grid sm:grid-cols-3 gap-4">
				<div class="sm:col-span-2">
					<label class="block text-xs font-medium text-gold-200 mb-1">Title *</label>
					<input required bind:value={title} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Type</label>
					<select bind:value={type} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50">
						<option value="video">Video</option>
						<option value="album">Album</option>
						<option value="audio">Audio</option>
						<option value="interview">Interview</option>
						<option value="article">Article</option>
					</select>
				</div>
			</div>

			<div>
				<label class="block text-xs font-medium text-gold-200 mb-1">Description</label>
				<textarea rows="2" bind:value={description} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50"></textarea>
			</div>

			<ImageUploadField label="Cover / Thumbnail" bind:value={thumbnail} folder="media" maxWidth={1000} />

			<div class="grid sm:grid-cols-3 gap-4">
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">URL</label>
					<input bind:value={url} placeholder="https://youtu.be/..." class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Platform</label>
					<input bind:value={platform} placeholder="YouTube, Spotify, etc." class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Release Date</label>
					<input type="date" bind:value={releaseDate} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
			</div>

			{#if type === "album"}
				<div class="border-t border-maroon-800 pt-4 space-y-4">
					<p class="text-xs font-semibold uppercase tracking-wider text-gold-300">Album Details</p>
					<div class="grid sm:grid-cols-2 gap-4">
						<div>
							<label class="block text-xs font-medium text-gold-200 mb-1">Label</label>
							<input bind:value={label} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
						</div>
						<div>
							<label class="block text-xs font-medium text-gold-200 mb-1">Format</label>
							<input bind:value={format} placeholder="CD/Digital" class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
						</div>
						<div>
							<label class="block text-xs font-medium text-gold-200 mb-1">Listen URL</label>
							<input bind:value={listenUrl} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
						</div>
						<div>
							<label class="block text-xs font-medium text-gold-200 mb-1">Buy URL</label>
							<input bind:value={buyUrl} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
						</div>
					</div>
					<div>
						<label class="block text-xs font-medium text-gold-200 mb-1">Tracklist (one per line: Title | Duration | Raga | Composer)</label>
						<textarea rows="4" bind:value={tracklistText} placeholder="Endaro Mahanubhavulu | 8:30 | Sri | Tyagaraja" class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-xs text-amber-50 font-mono"></textarea>
					</div>
				</div>
			{/if}

			<div class="grid sm:grid-cols-2 gap-4">
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Credits</label>
					<input bind:value={credits} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Tags (comma-separated)</label>
					<input bind:value={tagsText} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
			</div>

			<div class="flex gap-3 pt-2">
				<button type="submit" disabled={saving} class="inline-flex items-center gap-2 rounded-xl bg-gold-600 text-maroon-950 font-semibold px-5 py-2 text-sm hover:bg-gold-500 disabled:opacity-60">
					{#if saving}<Loader2 class="w-4 h-4 animate-spin" />{/if}
					<span>{editingId ? "Update Item" : "Create Item"}</span>
				</button>
				<button type="button" on:click={() => (showForm = false)} class="rounded-xl border border-maroon-700 px-4 py-2 text-sm text-amber-100/80 hover:bg-maroon-800">Cancel</button>
			</div>
		</form>
	{/if}

	{#if loading}
		<div class="flex items-center gap-2 text-amber-100/70 py-10 justify-center"><Loader2 class="w-5 h-5 animate-spin" /><span>Loading...</span></div>
	{:else if items.length === 0}
		<div class="rounded-2xl border border-maroon-800 bg-maroon-900/50 p-10 text-center text-sm text-amber-100/60">No media items or albums yet.</div>
	{:else}
		<div class="space-y-3">
			{#each items as item (item.id)}
				<div class="rounded-2xl border border-maroon-800 bg-maroon-900/70 p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
					<div class="flex items-center gap-4 min-w-0">
						{#if item.thumbnail}
							<img src={item.thumbnail} alt={item.title} class="w-16 h-16 rounded-lg object-cover shrink-0 border border-maroon-700" />
						{/if}
						<div class="min-w-0">
							<div class="flex flex-wrap items-center gap-2">
								<h3 class="font-semibold text-amber-50">{item.title}</h3>
								<span class="text-[10px] uppercase px-2 py-0.5 rounded-full bg-maroon-800 text-gold-200">{item.type}</span>
							</div>
							<p class="text-xs text-amber-100/65 mt-0.5">{item.releaseDate?.slice(0, 10)} {item.platform ? `• ${item.platform}` : ""}</p>
						</div>
					</div>
					<div class="flex gap-2 shrink-0">
						<button type="button" on:click={() => openEdit(item)} class="inline-flex items-center gap-1 rounded-lg border border-maroon-700 px-3 py-1.5 text-xs text-gold-200 hover:bg-maroon-800"><Pencil class="w-3.5 h-3.5" />Edit</button>
						<button type="button" on:click={() => handleDelete(item)} class="inline-flex items-center gap-1 rounded-lg border border-red-500/30 px-3 py-1.5 text-xs text-red-200 hover:bg-red-900/40"><Trash2 class="w-3.5 h-3.5" />Delete</button>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>
