<script lang="ts">
	import { onMount } from "svelte";
	import { Plus, Pencil, Trash2, Loader2, X } from "lucide-svelte";
	import type { ResearchWork } from "$lib/types";

	let items: (ResearchWork & { order?: number })[] = [];
	let loading = true;
	let saving = false;
	let error = "";
	let msg = "";
	let editingId: string | null = null;
	let showForm = false;

	let author: ResearchWork["author"] = "Dr. R Nithya";
	let title = "";
	let type: ResearchWork["type"] = "thesis";
	let description = "";
	let institution = "";
	let year = "";
	let url = "";
	let buttonText = "";
	let abstract = "";
	let tagsText = "";
	let order = 0;

	async function loadItems() {
		loading = true;
		error = "";
		try {
			const res = await fetch("/api/admin/cms/research");
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || "Failed to load research works.");
			items = ((json.items ?? []) as (ResearchWork & { order?: number })[]).sort(
				(a, b) => (a.order ?? 999) - (b.order ?? 999)
			);
		} catch (err) {
			error = err instanceof Error ? err.message : "Failed to load research works.";
		} finally {
			loading = false;
		}
	}

	onMount(loadItems);

	function openNew() {
		editingId = null;
		author = "Dr. R Nithya";
		title = "";
		type = "thesis";
		description = "";
		institution = "";
		year = "";
		url = "";
		buttonText = "";
		abstract = "";
		tagsText = "";
		order = items.length;
		showForm = true;
		msg = "";
		error = "";
	}

	function openEdit(item: ResearchWork & { order?: number }) {
		editingId = item.id;
		author = item.author ?? "Dr. R Nithya";
		title = item.title ?? "";
		type = item.type ?? "thesis";
		description = item.description ?? "";
		institution = item.institution ?? "";
		year = item.year ?? "";
		url = item.url ?? "";
		buttonText = item.buttonText ?? "";
		abstract = item.abstract ?? "";
		tagsText = (item.tags ?? []).join(", ");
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
			author,
			title: title.trim(),
			type,
			description: description.trim(),
			institution: institution.trim(),
			year: year.trim(),
			url: url.trim(),
			buttonText: buttonText.trim(),
			abstract: abstract.trim(),
			tags: tagsText.split(",").map((s) => s.trim()).filter(Boolean),
			order: Number(order) || 0,
		};
		try {
			const apiUrl = editingId ? `/api/admin/cms/research/${editingId}` : "/api/admin/cms/research";
			const res = await fetch(apiUrl, {
				method: editingId ? "PUT" : "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || "Save failed.");
			showForm = false;
			msg = editingId ? "Research work updated." : "Research work added.";
			await loadItems();
		} catch (err) {
			error = err instanceof Error ? err.message : "Save failed.";
		} finally {
			saving = false;
		}
	}

	async function handleDelete(item: ResearchWork) {
		if (!confirm(`Delete "${item.title}"?`)) return;
		const res = await fetch(`/api/admin/cms/research/${item.id}`, { method: "DELETE" });
		if (res.ok) {
			msg = "Research work deleted.";
			await loadItems();
		}
	}
</script>

<div class="space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<h1 class="font-display text-3xl text-gold-200">Research Works</h1>
			<p class="text-sm text-amber-100/70 mt-1">Manage doctoral theses, papers, presentations, and books.</p>
		</div>
		<button type="button" on:click={openNew} class="inline-flex items-center gap-2 rounded-xl bg-gold-600 text-maroon-950 font-semibold px-4 py-2.5 text-sm hover:bg-gold-500">
			<Plus class="w-4 h-4" />
			<span>Add Research Work</span>
		</button>
	</div>

	{#if msg}<div class="rounded-lg border border-green-500/40 bg-green-950/40 p-3 text-sm text-green-200">{msg}</div>{/if}
	{#if error}<div class="rounded-lg border border-red-500/40 bg-red-950/40 p-3 text-sm text-red-200">{error}</div>{/if}

	{#if showForm}
		<form on:submit|preventDefault={handleSave} class="rounded-2xl border border-gold-500/40 bg-maroon-900/90 p-6 space-y-4">
			<div class="flex items-center justify-between">
				<h2 class="font-display text-xl text-gold-200">{editingId ? "Edit Research Work" : "New Research Work"}</h2>
				<button type="button" on:click={() => (showForm = false)} class="text-amber-100/60 hover:text-gold-200"><X class="w-5 h-5" /></button>
			</div>

			<div class="grid sm:grid-cols-3 gap-4">
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Author</label>
					<select bind:value={author} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50">
						<option value="Dr. R Nithya">Dr. R Nithya</option>
						<option value="Dr. R Vidya">Dr. R Vidya</option>
						<option value="both">Both</option>
					</select>
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Type</label>
					<select bind:value={type} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50">
						<option value="thesis">Thesis</option>
						<option value="paper">Paper</option>
						<option value="presentation">Presentation</option>
						<option value="book">Book</option>
					</select>
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Year</label>
					<input bind:value={year} placeholder="2024" class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
			</div>

			<div>
				<label class="block text-xs font-medium text-gold-200 mb-1">Title *</label>
				<input required bind:value={title} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
			</div>

			<div>
				<label class="block text-xs font-medium text-gold-200 mb-1">Description</label>
				<textarea rows="2" bind:value={description} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50"></textarea>
			</div>

			<div>
				<label class="block text-xs font-medium text-gold-200 mb-1">Abstract</label>
				<textarea rows="3" bind:value={abstract} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50"></textarea>
			</div>

			<div class="grid sm:grid-cols-3 gap-4">
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Institution</label>
					<input bind:value={institution} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Link URL</label>
					<input bind:value={url} placeholder="/raagas or https://..." class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Button Label</label>
					<input bind:value={buttonText} placeholder="View Full Work" class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
			</div>

			<div class="grid sm:grid-cols-2 gap-4">
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Tags (comma-separated)</label>
					<input bind:value={tagsText} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Order</label>
					<input type="number" bind:value={order} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
			</div>

			<div class="flex gap-3 pt-2">
				<button type="submit" disabled={saving} class="inline-flex items-center gap-2 rounded-xl bg-gold-600 text-maroon-950 font-semibold px-5 py-2 text-sm hover:bg-gold-500 disabled:opacity-60">
					{#if saving}<Loader2 class="w-4 h-4 animate-spin" />{/if}
					<span>{editingId ? "Update Work" : "Save Work"}</span>
				</button>
				<button type="button" on:click={() => (showForm = false)} class="rounded-xl border border-maroon-700 px-4 py-2 text-sm text-amber-100/80 hover:bg-maroon-800">Cancel</button>
			</div>
		</form>
	{/if}

	{#if loading}
		<div class="flex items-center gap-2 text-amber-100/70 py-10 justify-center"><Loader2 class="w-5 h-5 animate-spin" /><span>Loading...</span></div>
	{:else if items.length === 0}
		<div class="rounded-2xl border border-maroon-800 bg-maroon-900/50 p-10 text-center text-sm text-amber-100/60">No research works yet.</div>
	{:else}
		<div class="space-y-3">
			{#each items as item (item.id)}
				<div class="rounded-2xl border border-maroon-800 bg-maroon-900/70 p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
					<div>
						<div class="flex items-center gap-2">
							<span class="text-[10px] uppercase px-2 py-0.5 rounded-full bg-maroon-800 text-gold-200">{item.type}</span>
							<span class="text-xs text-gold-300">{item.author}</span>
						</div>
						<h3 class="font-semibold text-amber-50 mt-1">{item.title}</h3>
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
