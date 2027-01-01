<script lang="ts">
	import { onMount } from "svelte";
	import { Plus, Pencil, Trash2, Loader2, X } from "lucide-svelte";
	import type { Testimonial } from "$lib/types";

	let items: Testimonial[] = [];
	let loading = true;
	let saving = false;
	let error = "";
	let msg = "";
	let editingId: string | null = null;
	let showForm = false;

	let content = "";
	let author = "";
	let role = "";
	let location = "";
	let rating = 5;
	let date = "";

	async function loadItems() {
		loading = true;
		error = "";
		try {
			const res = await fetch("/api/admin/cms/testimonials");
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || "Failed to load testimonials.");
			items = ((json.items ?? []) as Testimonial[]).sort(
				(a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
			);
		} catch (err) {
			error = err instanceof Error ? err.message : "Failed to load testimonials.";
		} finally {
			loading = false;
		}
	}

	onMount(loadItems);

	function openNew() {
		editingId = null;
		content = "";
		author = "";
		role = "Organizer";
		location = "Chennai";
		rating = 5;
		date = new Date().toISOString().slice(0, 10);
		showForm = true;
		msg = "";
		error = "";
	}

	function openEdit(item: Testimonial) {
		editingId = item.id;
		content = item.content ?? "";
		author = item.author ?? "";
		role = item.role ?? "";
		location = item.location ?? "";
		rating = item.rating ?? 5;
		date = item.date ? item.date.slice(0, 10) : "";
		showForm = true;
		msg = "";
		error = "";
	}

	async function handleSave() {
		saving = true;
		error = "";
		msg = "";
		const payload = {
			content: content.trim(),
			author: author.trim(),
			role: role.trim(),
			location: location.trim(),
			rating: Number(rating) || 5,
			date: date || new Date().toISOString().slice(0, 10),
		};
		try {
			const apiUrl = editingId ? `/api/admin/cms/testimonials/${editingId}` : "/api/admin/cms/testimonials";
			const res = await fetch(apiUrl, {
				method: editingId ? "PUT" : "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || "Save failed.");
			showForm = false;
			msg = editingId ? "Testimonial updated." : "Testimonial added.";
			await loadItems();
		} catch (err) {
			error = err instanceof Error ? err.message : "Save failed.";
		} finally {
			saving = false;
		}
	}

	async function handleDelete(item: Testimonial) {
		if (!confirm(`Delete testimonial from "${item.author}"?`)) return;
		const res = await fetch(`/api/admin/cms/testimonials/${item.id}`, { method: "DELETE" });
		if (res.ok) {
			msg = "Testimonial deleted.";
			await loadItems();
		}
	}
</script>

<div class="space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<h1 class="font-display text-3xl text-gold-200">Testimonials</h1>
			<p class="text-sm text-amber-100/70 mt-1">Manage student, organizer, and collaborator quotes displayed on the home page.</p>
		</div>
		<button type="button" on:click={openNew} class="inline-flex items-center gap-2 rounded-xl bg-gold-600 text-maroon-950 font-semibold px-4 py-2.5 text-sm hover:bg-gold-500">
			<Plus class="w-4 h-4" />
			<span>Add Testimonial</span>
		</button>
	</div>

	{#if msg}<div class="rounded-lg border border-green-500/40 bg-green-950/40 p-3 text-sm text-green-200">{msg}</div>{/if}
	{#if error}<div class="rounded-lg border border-red-500/40 bg-red-950/40 p-3 text-sm text-red-200">{error}</div>{/if}

	{#if showForm}
		<form on:submit|preventDefault={handleSave} class="rounded-2xl border border-gold-500/40 bg-maroon-900/90 p-6 space-y-4">
			<div class="flex items-center justify-between">
				<h2 class="font-display text-xl text-gold-200">{editingId ? "Edit Testimonial" : "New Testimonial"}</h2>
				<button type="button" on:click={() => (showForm = false)} class="text-amber-100/60 hover:text-gold-200"><X class="w-5 h-5" /></button>
			</div>

			<div>
				<label class="block text-xs font-medium text-gold-200 mb-1">Quote *</label>
				<textarea required rows="3" bind:value={content} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50"></textarea>
			</div>

			<div class="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
				<div class="lg:col-span-2">
					<label class="block text-xs font-medium text-gold-200 mb-1">Author *</label>
					<input required bind:value={author} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Role</label>
					<input bind:value={role} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Location</label>
					<input bind:value={location} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
				<div>
					<label class="block text-xs font-medium text-gold-200 mb-1">Date</label>
					<input type="date" bind:value={date} class="w-full rounded-lg bg-maroon-950 border border-maroon-700 px-3 py-2 text-sm text-amber-50" />
				</div>
			</div>

			<div class="flex gap-3 pt-2">
				<button type="submit" disabled={saving} class="inline-flex items-center gap-2 rounded-xl bg-gold-600 text-maroon-950 font-semibold px-5 py-2 text-sm hover:bg-gold-500 disabled:opacity-60">
					{#if saving}<Loader2 class="w-4 h-4 animate-spin" />{/if}
					<span>{editingId ? "Update Testimonial" : "Save Testimonial"}</span>
				</button>
				<button type="button" on:click={() => (showForm = false)} class="rounded-xl border border-maroon-700 px-4 py-2 text-sm text-amber-100/80 hover:bg-maroon-800">Cancel</button>
			</div>
		</form>
	{/if}

	{#if loading}
		<div class="flex items-center gap-2 text-amber-100/70 py-10 justify-center"><Loader2 class="w-5 h-5 animate-spin" /><span>Loading...</span></div>
	{:else if items.length === 0}
		<div class="rounded-2xl border border-maroon-800 bg-maroon-900/50 p-10 text-center text-sm text-amber-100/60">No testimonials yet.</div>
	{:else}
		<div class="grid md:grid-cols-2 gap-4">
			{#each items as item (item.id)}
				<div class="rounded-2xl border border-maroon-800 bg-maroon-900/70 p-5 flex flex-col justify-between gap-4">
					<div>
						<p class="text-sm text-amber-50/90 italic">"{item.content}"</p>
						<p class="text-xs text-gold-200 mt-3">— {item.author}{item.role ? `, ${item.role}` : ""}{item.location ? ` (${item.location})` : ""}</p>
					</div>
					<div class="flex gap-2">
						<button type="button" on:click={() => openEdit(item)} class="inline-flex items-center gap-1 rounded-lg border border-maroon-700 px-3 py-1.5 text-xs text-gold-200 hover:bg-maroon-800"><Pencil class="w-3.5 h-3.5" />Edit</button>
						<button type="button" on:click={() => handleDelete(item)} class="inline-flex items-center gap-1 rounded-lg border border-red-500/30 px-3 py-1.5 text-xs text-red-200 hover:bg-red-900/40"><Trash2 class="w-3.5 h-3.5" />Delete</button>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>
