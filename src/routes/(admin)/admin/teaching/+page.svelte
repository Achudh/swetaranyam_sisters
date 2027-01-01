<script lang="ts">
	import { onMount } from "svelte";
	import { Plus, Pencil, Trash2, Loader2, X } from "lucide-svelte";
	import type { TeachingProgram } from "$lib/types";

	let items: (TeachingProgram & { order?: number })[] = [];
	let loading = true;
	let saving = false;
	let error = "";
	let msg = "";
	let editingId: string | null = null;
	let showForm = false;

	let level: TeachingProgram["level"] = "beginner";
	let title = "";
	let description = "";
	let duration = "Self paced";
	let format = "Offline and Online";
	let contactInfo = "swetaranyamsisters@gmail.com";
	let topicsText = "";
	let prerequisitesText = "";
	let order = 0;

	async function loadItems() {
		loading = true;
		error = "";
		try {
			const res = await fetch("/api/admin/cms/teaching");
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || "Failed to load teaching programs.");
			const rank: Record<string, number> = { beginner: 0, intermediate: 1, advanced: 2 };
			items = ((json.items ?? []) as (TeachingProgram & { order?: number })[]).sort(
				(a, b) => (a.order ?? rank[a.level] ?? 99) - (b.order ?? rank[b.level] ?? 99)
			);
		} catch (err) {
			error = err instanceof Error ? err.message : "Failed to load teaching programs.";
		} finally {
			loading = false;
		}
	}

	onMount(loadItems);

	function openNew() {
		editingId = null;
		level = "beginner";
		title = "";
		description = "";
		duration = "Self paced";
		format = "Offline and Online";
		contactInfo = "swetaranyamsisters@gmail.com";
		topicsText = "";
		prerequisitesText = "";
		order = items.length;
		showForm = true;
		msg = "";
		error = "";
	}

	function openEdit(item: TeachingProgram & { order?: number }) {
		editingId = item.id;
		level = item.level ?? "beginner";
		title = item.title ?? "";
		description = item.description ?? "";
		duration = item.duration ?? "";
		format = item.format ?? "";
		contactInfo = item.contactInfo ?? "";
		topicsText = (item.topics ?? []).join("\n");
		prerequisitesText = (item.prerequisites ?? []).join("\n");
		order = item.order ?? 0;
		showForm = true;
		msg = "";
		error = "";
	}

	async function handleSave() {
		saving = true;
		error = "";
		msg = "";
		const payload = {
			level,
			title: title.trim(),
			description: description.trim(),
			duration: duration.trim(),
			format: format.trim(),
			contactInfo: contactInfo.trim(),
			topics: topicsText.split("\n").map((s) => s.trim()).filter(Boolean),
			prerequisites: prerequisitesText.split("\n").map((s) => s.trim()).filter(Boolean),
			order: Number(order) || 0,
		};
		try {
			const url = editingId ? `/api/admin/cms/teaching/${editingId}` : "/api/admin/cms/teaching";
			const res = await fetch(url, {
				method: editingId ? "PUT" : "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || "Save failed.");
			showForm = false;
			msg = editingId ? "Program updated." : "Program added.";
			await loadItems();
		} catch (err) {
			error = err instanceof Error ? err.message : "Save failed.";
		} finally {
			saving = false;
		}
	}

	async function handleDelete(item: TeachingProgram) {
		if (!confirm(`Delete "${item.title}"?`)) return;
		const res = await fetch(`/api/admin/cms/teaching/${item.id}`, { method: "DELETE" });
		if (res.ok) {
			msg = "Program deleted.";
			await loadItems();
		}
	}
</script>

<div class="space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<h1 class="font-display text-3xl text-gold-200">Teaching Programs</h1>
			<p class="text-sm text-amber-100/70 mt-1">Manage beginner, intermediate, and advanced Carnatic music programs.</p>
		</div>
		<button type="button" on:click={openNew} class="inline-flex items-center gap-2 rounded-xl bg-gold-600 text-maroon-950 font-semibold px-4 py-2.5 text-sm hover:bg-gold-500">
			<Plus class="w-4 h-4" />
			<span>Add Program</span>
		</button>
	</div>

	{#if msg}<div class="rounded-lg border border-green-500/40 bg-green-950/40 p-3 text-sm text-green-200">{msg}</div>{/if}
	{#if error}<div class="rounded-lg border border-red-500/40 bg-red-950/40 p-3 text-sm text-red-200">{error}</div>{/if}

	{#if showForm}
		<form on:submit|preventDefault={handleSave} class="rounded-2xl border border-gold-500/40 bg-maroon-900/90 p-6 space-y-4">
			<div class="flex items-center justify-between">
				<h2 class="font-display text-xl text-gold-200">{editingId ? "Edit Program" : "New Teaching Program"}</h2>
				<button type="button" on:click={() => (showForm = false)} class="text-amber-100/60 hover:text-gold-200"><X class="w-5 h-5" /></button>
			</div>

			<div class="grid sm:grid-cols-3 gap-4">
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Level</label>
					<select bind:value={level} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50">
						<option value="beginner">Beginner</option>
						<option value="intermediate">Intermediate</option>
						<option value="advanced">Advanced</option>
					</select>
				</div>
				<div class="sm:col-span-2">
					<label class="block text-xs font-medium text-gold-200 mb-1">Title *</label>
					<input required bind:value={title} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
			</div>

			<div>
				<label class="block text-xs font-medium text-gold-200 mb-1">Description</label>
				<textarea rows="2" bind:value={description} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50"></textarea>
			</div>

			<div class="grid sm:grid-cols-4 gap-4">
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Duration</label>
					<input bind:value={duration} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Format</label>
					<input bind:value={format} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Contact Email</label>
					<input bind:value={contactInfo} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Order</label>
					<input type="number" bind:value={order} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
			</div>

			<div class="grid sm:grid-cols-2 gap-4">
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Topics (one per line)</label>
					<textarea rows="4" bind:value={topicsText} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50"></textarea>
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Prerequisites (one per line)</label>
					<textarea rows="4" bind:value={prerequisitesText} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50"></textarea>
				</div>
			</div>

			<div class="flex gap-3 pt-2">
				<button type="submit" disabled={saving} class="inline-flex items-center gap-2 rounded-xl bg-gold-600 text-maroon-950 font-semibold px-5 py-2 text-sm hover:bg-gold-500 disabled:opacity-60">
					{#if saving}<Loader2 class="w-4 h-4 animate-spin" />{/if}
					<span>{editingId ? "Update Program" : "Save Program"}</span>
				</button>
				<button type="button" on:click={() => (showForm = false)} class="rounded-xl border border-maroon-700 px-4 py-2 text-sm text-amber-100/80 hover:bg-maroon-800">Cancel</button>
			</div>
		</form>
	{/if}

	{#if loading}
		<div class="flex items-center gap-2 text-amber-100/70 py-10 justify-center"><Loader2 class="w-5 h-5 animate-spin" /><span>Loading...</span></div>
	{:else if items.length === 0}
		<div class="rounded-2xl border border-maroon-800 bg-maroon-900/50 p-10 text-center text-sm text-amber-100/60">No teaching programs yet.</div>
	{:else}
		<div class="space-y-3">
			{#each items as item (item.id)}
				<div class="rounded-2xl border border-maroon-800 bg-maroon-900/70 p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
					<div>
						<span class="text-[10px] uppercase px-2 py-0.5 rounded-full bg-maroon-800 text-gold-200">{item.level}</span>
						<h3 class="font-semibold text-amber-50 mt-1">{item.title}</h3>
						<p class="text-xs text-amber-100/65">{item.duration} • {item.format}</p>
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
