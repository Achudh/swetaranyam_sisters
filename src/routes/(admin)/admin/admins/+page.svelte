<script lang="ts">
	import { onMount } from "svelte";
	import { UserPlus, Trash2, Shield, Loader2 } from "lucide-svelte";
	import type { AdminUserRecord } from "$lib/types";

	let admins: AdminUserRecord[] = [];
	let newEmail = "";
	let loading = true;
	let saving = false;
	let error = "";
	let msg = "";

	async function loadAdmins() {
		loading = true;
		error = "";
		try {
			const res = await fetch("/api/admin/admins");
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || "Failed to load admins.");
			admins = json.items ?? [];
		} catch (err) {
			error = err instanceof Error ? err.message : "Failed to load admins.";
		} finally {
			loading = false;
		}
	}

	onMount(loadAdmins);

	async function addAdmin() {
		if (!newEmail.trim()) return;
		saving = true;
		error = "";
		msg = "";
		try {
			const res = await fetch("/api/admin/admins", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ email: newEmail.trim() }),
			});
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || "Failed to add admin.");
			msg = `Added ${json.email}. They can now sign in with Google at /admin/login.`;
			newEmail = "";
			await loadAdmins();
		} catch (err) {
			error = err instanceof Error ? err.message : "Failed to add admin.";
		} finally {
			saving = false;
		}
	}

	async function removeAdmin(email: string) {
		if (!confirm(`Remove admin access for ${email}?`)) return;
		error = "";
		msg = "";
		try {
			const res = await fetch("/api/admin/admins", {
				method: "DELETE",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ email }),
			});
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || "Failed to remove admin.");
			await loadAdmins();
		} catch (err) {
			error = err instanceof Error ? err.message : "Failed to remove admin.";
		}
	}
</script>

<div class="space-y-6 max-w-2xl">
	<div>
		<h1 class="font-display text-3xl text-gold-200">Admin Users</h1>
		<p class="text-sm text-amber-100/70 mt-1">
			Control which Google accounts can sign in to the admin panel.
		</p>
	</div>

	{#if msg}
		<div class="rounded-lg border border-green-500/40 bg-green-950/40 p-3 text-sm text-green-200">{msg}</div>
	{/if}
	{#if error}
		<div class="rounded-lg border border-red-500/40 bg-red-950/40 p-3 text-sm text-red-200">{error}</div>
	{/if}

	<form on:submit|preventDefault={addAdmin} class="flex flex-col sm:flex-row gap-3">
		<input
			type="email"
			required
			bind:value={newEmail}
			placeholder="sister@gmail.com"
			class="flex-1 rounded-xl bg-maroon-900 border border-maroon-700 px-4 py-2.5 text-sm text-amber-50 placeholder:text-amber-50/40 focus:outline-none focus:ring-2 focus:ring-gold-500/70"
		/>
		<button
			type="submit"
			disabled={saving}
			class="inline-flex items-center justify-center gap-2 rounded-xl bg-gold-600 text-maroon-950 font-semibold px-5 py-2.5 text-sm hover:bg-gold-500 disabled:opacity-60"
		>
			{#if saving}
				<Loader2 class="w-4 h-4 animate-spin" />
			{:else}
				<UserPlus class="w-4 h-4" />
			{/if}
			<span>Add Admin</span>
		</button>
	</form>

	{#if loading}
		<div class="flex items-center gap-2 text-amber-100/60 text-sm py-8">
			<Loader2 class="w-4 h-4 animate-spin" />
			<span>Loading admin list...</span>
		</div>
	{:else}
		<div class="rounded-2xl border border-maroon-800 bg-maroon-900/70 divide-y divide-maroon-800">
			{#each admins as admin (admin.email)}
				<div class="flex items-center justify-between gap-4 p-4">
					<div class="flex items-center gap-3 min-w-0">
						<Shield class="w-4 h-4 text-gold-300 shrink-0" />
						<div class="min-w-0">
							<p class="text-sm font-medium text-amber-50 truncate">{admin.email}</p>
							<p class="text-[11px] text-amber-100/50">
								{admin.isBootstrap ? "Bootstrap admin (ADMIN_EMAILS env)" : `Added by ${admin.addedBy || "admin"}`}
							</p>
						</div>
					</div>
					{#if !admin.isBootstrap}
						<button
							type="button"
							on:click={() => removeAdmin(admin.email)}
							class="inline-flex items-center gap-1 rounded-lg border border-red-500/30 px-2.5 py-1.5 text-xs text-red-200 hover:bg-red-900/40"
						>
							<Trash2 class="w-3.5 h-3.5" />
							<span>Remove</span>
						</button>
					{/if}
				</div>
			{/each}
		</div>
	{/if}
</div>
