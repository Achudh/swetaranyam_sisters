<script lang="ts">
	import { onMount } from "svelte";
	import { Search, Download, Trash2, Mail, Loader2 } from "lucide-svelte";
	import type { ContactStatus, ContactSubmission } from "$lib/types";

	let items: ContactSubmission[] = [];
	let selected: ContactSubmission | null = null;
	let loading = true;
	let saving = false;
	let error = "";
	let search = "";
	let statusFilter: "all" | ContactStatus = "all";
	let notesDraft = "";

	const statusBadges: Record<ContactStatus, string> = {
		new: "bg-gold-600/25 text-gold-200 border-gold-500/40",
		read: "bg-blue-500/20 text-blue-200 border-blue-400/30",
		replied: "bg-green-500/20 text-green-200 border-green-400/30",
		archived: "bg-maroon-800 text-amber-100/60 border-maroon-700",
	};

	async function loadContacts() {
		loading = true;
		error = "";
		try {
			const res = await fetch("/api/admin/contacts");
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || "Failed to load submissions.");
			items = json.items ?? [];
			if (selected) {
				selected = items.find((i) => i.id === selected?.id) ?? null;
			}
		} catch (err) {
			error = err instanceof Error ? err.message : "Failed to load submissions.";
		} finally {
			loading = false;
		}
	}

	onMount(loadContacts);

	$: filtered = items.filter((item) => {
		if (statusFilter !== "all" && item.status !== statusFilter) return false;
		if (!search.trim()) return true;
		const q = search.toLowerCase();
		return (
			item.name.toLowerCase().includes(q) ||
			item.email.toLowerCase().includes(q) ||
			item.organization.toLowerCase().includes(q) ||
			item.message.toLowerCase().includes(q)
		);
	});

	function selectItem(item: ContactSubmission) {
		selected = item;
		notesDraft = item.notes || "";
		if (item.status === "new") {
			void updateSubmission(item.id, { status: "read" });
		}
	}

	async function updateSubmission(id: string, patch: { status?: ContactStatus; notes?: string }) {
		saving = true;
		error = "";
		try {
			const res = await fetch(`/api/admin/contacts/${id}`, {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(patch),
			});
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || "Update failed.");
			items = items.map((i) => (i.id === id ? { ...i, ...patch } : i));
			if (selected?.id === id) {
				selected = { ...selected, ...patch };
			}
		} catch (err) {
			error = err instanceof Error ? err.message : "Update failed.";
		} finally {
			saving = false;
		}
	}

	async function deleteSubmission(id: string) {
		if (!confirm("Delete this contact submission permanently?")) return;
		try {
			const res = await fetch(`/api/admin/contacts/${id}`, { method: "DELETE" });
			if (!res.ok) throw new Error("Delete failed.");
			items = items.filter((i) => i.id !== id);
			if (selected?.id === id) selected = null;
		} catch (err) {
			error = err instanceof Error ? err.message : "Delete failed.";
		}
	}

	function csvEscape(value: string): string {
		const str = String(value ?? "").replace(/\r?\n/g, " ");
		return `"${str.replace(/"/g, '""')}"`;
	}

	function exportCsv() {
		const headers = ["Date", "Status", "Name", "Email", "Organization", "Phone", "Message", "Notes"];
		const rows = filtered.map((i) =>
			[
				i.createdAt,
				i.status,
				i.name,
				i.email,
				i.organization,
				i.phone,
				i.message,
				i.notes,
			]
				.map(csvEscape)
				.join(",")
		);
		const csv = [headers.join(","), ...rows].join("\n");
		const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `contact-submissions-${new Date().toISOString().slice(0, 10)}.csv`;
		a.click();
		URL.revokeObjectURL(url);
	}

	function formatDate(iso: string): string {
		try {
			return new Date(iso).toLocaleString("en-IN", {
				dateStyle: "medium",
				timeStyle: "short",
			});
		} catch {
			return iso;
		}
	}
</script>

<div class="space-y-6">
	<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
		<div>
			<h1 class="font-display text-3xl text-gold-200">Contact Inquiries</h1>
			<p class="text-sm text-amber-100/70 mt-1">
				Review, triage, and export contact form submissions.
			</p>
		</div>

		<button
			type="button"
			on:click={exportCsv}
			disabled={filtered.length === 0}
			class="inline-flex items-center gap-2 rounded-xl border border-gold-500/50 bg-maroon-800 px-4 py-2 text-sm font-medium text-gold-200 hover:bg-maroon-700 disabled:opacity-50"
		>
			<Download class="w-4 h-4" />
			<span>Export CSV ({filtered.length})</span>
		</button>
	</div>

	{#if error}
		<div class="rounded-lg border border-red-500/40 bg-red-950/40 p-3 text-sm text-red-200">{error}</div>
	{/if}

	<div class="flex flex-col sm:flex-row gap-3">
		<div class="relative flex-1">
			<Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-amber-100/45" />
			<input
				type="search"
				bind:value={search}
				placeholder="Search name, email, organization, or message..."
				class="w-full rounded-xl bg-maroon-900 border border-maroon-700 pl-9 pr-3 py-2 text-sm text-amber-50 placeholder:text-amber-50/40 focus:outline-none focus:ring-2 focus:ring-gold-500/70"
			/>
		</div>

		<div class="flex gap-1.5 flex-wrap">
			{#each ["all", "new", "read", "replied", "archived"] as status}
				<button
					type="button"
					on:click={() => (statusFilter = status as "all" | ContactStatus)}
					class="rounded-lg px-3 py-2 text-xs font-medium capitalize border transition-colors {statusFilter === status ? 'bg-gold-600 text-maroon-950 border-gold-500' : 'bg-maroon-900 text-amber-100/75 border-maroon-700 hover:bg-maroon-800'}"
				>
					{status}
				</button>
			{/each}
		</div>
	</div>

	{#if loading}
		<div class="flex items-center gap-2 text-amber-100/70 py-12 justify-center">
			<Loader2 class="w-5 h-5 animate-spin" />
			<span>Loading submissions...</span>
		</div>
	{:else if filtered.length === 0}
		<div class="rounded-2xl border border-maroon-800 bg-maroon-900/50 p-10 text-center text-sm text-amber-100/60">
			No contact submissions match your filter.
		</div>
	{:else}
		<div class="grid lg:grid-cols-12 gap-5 items-start">
			<div class="lg:col-span-5 space-y-2 max-h-[70vh] overflow-y-auto pr-1">
				{#each filtered as item (item.id)}
					<button
						type="button"
						on:click={() => selectItem(item)}
						class="w-full text-left rounded-xl border p-4 transition-colors {selected?.id === item.id ? 'border-gold-500 bg-maroon-800/80' : 'border-maroon-800 bg-maroon-900/60 hover:bg-maroon-800/50'}"
					>
						<div class="flex items-center justify-between gap-2 mb-1">
							<span class="font-semibold text-sm text-amber-50 truncate">{item.name}</span>
							<span class="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border {statusBadges[item.status]}">
								{item.status}
							</span>
						</div>
						<p class="text-xs text-amber-100/65 truncate">{item.email}</p>
						<p class="text-xs text-amber-100/80 mt-2 line-clamp-2">{item.message}</p>
						<p class="text-[11px] text-amber-100/45 mt-2">{formatDate(item.createdAt)}</p>
					</button>
				{/each}
			</div>

			<div class="lg:col-span-7">
				{#if selected}
					<div class="rounded-2xl border border-maroon-800 bg-maroon-900/80 p-6 space-y-5">
						<div class="flex flex-wrap items-start justify-between gap-4 border-b border-maroon-800 pb-4">
							<div>
								<h2 class="font-display text-2xl text-gold-200">{selected.name}</h2>
								<p class="text-sm text-amber-100/80 mt-0.5">{selected.email}</p>
								{#if selected.organization || selected.phone}
									<p class="text-xs text-amber-100/60 mt-1">
										{[selected.organization, selected.phone].filter(Boolean).join(" • ")}
									</p>
								{/if}
								<p class="text-xs text-amber-100/45 mt-1">{formatDate(selected.createdAt)}</p>
							</div>

							<div class="flex items-center gap-2">
								<a
									href="mailto:{selected.email}?subject=Re: Swetaranyam Sisters Inquiry"
									class="inline-flex items-center gap-1.5 rounded-lg bg-gold-600 text-maroon-950 font-semibold px-3 py-2 text-xs hover:bg-gold-500"
								>
									<Mail class="w-3.5 h-3.5" />
									<span>Reply</span>
								</a>
								<button
									type="button"
									on:click={() => selected && deleteSubmission(selected.id)}
									class="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-950/40 text-red-200 px-3 py-2 text-xs hover:bg-red-900/50"
								>
									<Trash2 class="w-3.5 h-3.5" />
									<span>Delete</span>
								</button>
							</div>
						</div>

						<div class="rounded-xl bg-maroon-950/70 border border-maroon-800 p-4 text-sm text-amber-50/90 whitespace-pre-wrap leading-relaxed">
							{selected.message}
						</div>

						<div class="space-y-2">
							<p class="text-xs font-medium text-gold-200">Status</p>
							<div class="flex flex-wrap gap-2">
								{#each ["new", "read", "replied", "archived"] as st}
									<button
										type="button"
										disabled={saving}
										on:click={() => selected && updateSubmission(selected.id, { status: st as ContactStatus })}
										class="rounded-lg px-3 py-1.5 text-xs capitalize border transition-colors {selected.status === st ? 'bg-gold-600 text-maroon-950 border-gold-500 font-semibold' : 'bg-maroon-950/60 text-amber-100/75 border-maroon-700 hover:bg-maroon-800'}"
									>
										{st}
									</button>
								{/each}
							</div>
						</div>

						<div class="space-y-2">
							<label for="notes" class="block text-xs font-medium text-gold-200">Internal Notes</label>
							<textarea
								id="notes"
								rows="3"
								bind:value={notesDraft}
								placeholder="Add follow-up notes visible only to admins..."
								class="w-full rounded-xl bg-maroon-950/70 border border-maroon-700 p-3 text-sm text-amber-50 placeholder:text-amber-50/40 focus:outline-none focus:ring-2 focus:ring-gold-500/70"
							></textarea>
							<button
								type="button"
								disabled={saving}
								on:click={() => selected && updateSubmission(selected.id, { notes: notesDraft })}
								class="rounded-lg bg-maroon-800 border border-gold-500/40 text-gold-200 px-4 py-2 text-xs font-medium hover:bg-maroon-700 disabled:opacity-50"
							>
								{saving ? "Saving..." : "Save Notes"}
							</button>
						</div>
					</div>
				{:else}
					<div class="rounded-2xl border border-maroon-800 bg-maroon-900/40 p-12 text-center text-sm text-amber-100/55">
						Select a submission from the left to read details, reply, or add notes.
					</div>
				{/if}
			</div>
		</div>
	{/if}
</div>
