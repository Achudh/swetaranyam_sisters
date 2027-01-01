<script lang="ts">
	import { onMount } from "svelte";
	import { Plus, Pencil, Trash2, Loader2, X } from "lucide-svelte";
	import ImageUploadField from "$lib/components/admin/ImageUploadField.svelte";
	import type { Performance } from "$lib/types";

	let items: Performance[] = [];
	let loading = true;
	let saving = false;
	let error = "";
	let msg = "";
	let editingId: string | null = null;
	let showForm = false;

	let title = "";
	let date = "";
	let venue = "";
	let location = "";
	let description = "";
	let type: Performance["type"] = "concert";
	let status: Performance["status"] = "upcoming";
	let image = "";
	let videoUrl = "";
	let locationUrl = "";
	let accompanimentText = "";
	let tagsText = "";

	async function loadItems() {
		loading = true;
		error = "";
		try {
			const res = await fetch("/api/admin/cms/performances");
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || "Failed to load performances.");
			items = ((json.items ?? []) as Performance[]).sort(
				(a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
			);
		} catch (err) {
			error = err instanceof Error ? err.message : "Failed to load performances.";
		} finally {
			loading = false;
		}
	}

	onMount(loadItems);

	function openNew() {
		editingId = null;
		title = "";
		date = new Date().toISOString().slice(0, 16);
		venue = "";
		location = "";
		description = "";
		type = "concert";
		status = "upcoming";
		image = "";
		videoUrl = "";
		locationUrl = "";
		accompanimentText = "";
		tagsText = "";
		showForm = true;
		msg = "";
		error = "";
	}

	function openEdit(item: Performance) {
		editingId = item.id;
		title = item.title ?? "";
		date = item.date ? item.date.slice(0, 16) : "";
		venue = item.venue ?? "";
		location = item.location ?? "";
		description = item.description ?? "";
		type = item.type ?? "concert";
		status = item.status ?? "upcoming";
		image = item.image ?? "";
		videoUrl = item.videoUrl ?? "";
		locationUrl = item.locationUrl ?? "";
		accompanimentText = (item.accompaniment ?? []).join("\n");
		tagsText = (item.tags ?? []).join(", ");
		showForm = true;
		msg = "";
		error = "";
	}

	async function handleSave() {
		saving = true;
		error = "";
		msg = "";
		const payload = {
			title: title.trim(),
			date: date ? new Date(date).toISOString() : new Date().toISOString(),
			venue: venue.trim(),
			location: location.trim(),
			description: description.trim(),
			type,
			status,
			image: image.trim(),
			videoUrl: videoUrl.trim(),
			locationUrl: locationUrl.trim(),
			accompaniment: accompanimentText.split("\n").map((s) => s.trim()).filter(Boolean),
			tags: tagsText.split(",").map((s) => s.trim()).filter(Boolean),
		};

		try {
			const url = editingId ? `/api/admin/cms/performances/${editingId}` : "/api/admin/cms/performances";
			const res = await fetch(url, {
				method: editingId ? "PUT" : "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || "Save failed.");
			showForm = false;
			msg = editingId ? "Performance updated." : "Performance added.";
			await loadItems();
		} catch (err) {
			error = err instanceof Error ? err.message : "Save failed.";
		} finally {
			saving = false;
		}
	}

	async function handleDelete(item: Performance) {
		if (!confirm(`Delete "${item.title}"?`)) return;
		try {
			const res = await fetch(`/api/admin/cms/performances/${item.id}`, { method: "DELETE" });
			if (!res.ok) throw new Error("Delete failed.");
			msg = "Performance deleted.";
			await loadItems();
		} catch (err) {
			error = err instanceof Error ? err.message : "Delete failed.";
		}
	}
</script>

<div class="space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<h1 class="font-display text-3xl text-gold-200">Performances</h1>
			<p class="text-sm text-amber-100/70 mt-1">Manage upcoming concerts, lecture-demos, workshops, and past events.</p>
		</div>
		<button type="button" on:click={openNew} class="inline-flex items-center gap-2 rounded-xl bg-gold-600 text-maroon-950 font-semibold px-4 py-2.5 text-sm hover:bg-gold-500">
			<Plus class="w-4 h-4" />
			<span>Add Performance</span>
		</button>
	</div>

	{#if msg}<div class="rounded-lg border border-green-500/40 bg-green-950/40 p-3 text-sm text-green-200">{msg}</div>{/if}
	{#if error}<div class="rounded-lg border border-red-500/40 bg-red-950/40 p-3 text-sm text-red-200">{error}</div>{/if}

	{#if showForm}
		<form on:submit|preventDefault={handleSave} class="rounded-2xl border border-gold-500/40 bg-maroon-900/90 p-6 space-y-4">
			<div class="flex items-center justify-between">
				<h2 class="font-display text-xl text-gold-200">{editingId ? "Edit Performance" : "New Performance"}</h2>
				<button type="button" on:click={() => (showForm = false)} class="text-amber-100/60 hover:text-gold-200"><X class="w-5 h-5" /></button>
			</div>

			<div class="grid sm:grid-cols-2 gap-4">
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Title *</label>
					<input required bind:value={title} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Date &amp; Time *</label>
					<input type="datetime-local" required bind:value={date} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Venue *</label>
					<input required bind:value={venue} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Location *</label>
					<input required bind:value={location} placeholder="Mylapore, Chennai" class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Type</label>
					<select bind:value={type} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50">
						<option value="concert">Concert</option>
						<option value="lecture-demo">Lecture-Demo</option>
						<option value="workshop">Workshop</option>
						<option value="festival">Festival</option>
					</select>
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Status</label>
					<select bind:value={status} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50">
						<option value="upcoming">Upcoming</option>
						<option value="past">Past</option>
						<option value="cancelled">Cancelled</option>
					</select>
				</div>
			</div>

			<div>
				<label class="block text-xs font-medium text-gold-200 mb-1">Description</label>
				<textarea rows="3" bind:value={description} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50"></textarea>
			</div>

			<ImageUploadField label="Poster / Venue Image" bind:value={image} folder="performances" maxWidth={1200} />

			<div class="grid sm:grid-cols-2 gap-4">
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Map / Location URL</label>
					<input bind:value={locationUrl} placeholder="https://maps.app.goo.gl/..." class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Video URL</label>
					<input bind:value={videoUrl} placeholder="https://youtu.be/..." class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
			</div>

			<div class="grid sm:grid-cols-2 gap-4">
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Accompaniment (one per line)</label>
					<textarea rows="3" bind:value={accompanimentText} placeholder="Violin by R.Raghul" class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50"></textarea>
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Tags (comma-separated)</label>
					<input bind:value={tagsText} placeholder="festival, lec-dem" class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
			</div>

			<div class="flex gap-3 pt-2">
				<button type="submit" disabled={saving} class="inline-flex items-center gap-2 rounded-xl bg-gold-600 text-maroon-950 font-semibold px-5 py-2 text-sm hover:bg-gold-500 disabled:opacity-60">
					{#if saving}<Loader2 class="w-4 h-4 animate-spin" />{/if}
					<span>{editingId ? "Update Performance" : "Create Performance"}</span>
				</button>
				<button type="button" on:click={() => (showForm = false)} class="rounded-xl border border-maroon-700 px-4 py-2 text-sm text-amber-100/80 hover:bg-maroon-800">Cancel</button>
			</div>
		</form>
	{/if}

	{#if loading}
		<div class="flex items-center gap-2 text-amber-100/70 py-10 justify-center"><Loader2 class="w-5 h-5 animate-spin" /><span>Loading...</span></div>
	{:else if items.length === 0}
		<div class="rounded-2xl border border-maroon-800 bg-maroon-900/50 p-10 text-center text-sm text-amber-100/60">No performances yet. Click "Add Performance" or seed defaults from the Dashboard.</div>
	{:else}
		<div class="space-y-3">
			{#each items as item (item.id)}
				<div class="rounded-2xl border border-maroon-800 bg-maroon-900/70 p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
					<div class="flex items-center gap-4 min-w-0">
						{#if item.image}
							<img src={item.image} alt={item.title} class="w-16 h-16 rounded-lg object-cover shrink-0 border border-maroon-700" />
						{/if}
						<div class="min-w-0">
							<div class="flex flex-wrap items-center gap-2">
								<h3 class="font-semibold text-amber-50">{item.title}</h3>
								<span class="text-[10px] uppercase px-2 py-0.5 rounded-full {item.status === 'upcoming' ? 'bg-green-600/30 text-green-200' : 'bg-maroon-800 text-amber-100/60'}">{item.status}</span>
							</div>
							<p class="text-xs text-amber-100/65 mt-0.5">{item.venue} • {item.location} • {item.date?.slice(0, 10)}</p>
						</div>
					</div>
					<div class="flex gap-2 shrink-0">
						<button type="button" on:click={() => openEdit(item)} class="inline-flex items-center gap-1 rounded-lg border border-maroon-700 bg-maroon-950/60 px-3 py-1.5 text-xs text-gold-200 hover:bg-maroon-800"><Pencil class="w-3.5 h-3.5" />Edit</button>
						<button type="button" on:click={() => handleDelete(item)} class="inline-flex items-center gap-1 rounded-lg border border-red-500/30 px-3 py-1.5 text-xs text-red-200 hover:bg-red-900/40"><Trash2 class="w-3.5 h-3.5" />Delete</button>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>
