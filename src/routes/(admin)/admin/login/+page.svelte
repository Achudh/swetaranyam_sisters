<script lang="ts">
	import { goto } from "$app/navigation";
	import { signInWithGoogleForAdmin } from "$lib/client/firebase";
	import { Loader2, ShieldCheck } from "lucide-svelte";
	import type { LayoutData } from "../$types";

	export let data: LayoutData;

	let loading = false;
	let error = "";

	async function handleGoogleLogin() {
		loading = true;
		error = "";
		try {
			const { idToken } = await signInWithGoogleForAdmin();
			const res = await fetch("/api/auth/session", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ idToken }),
			});
			const result = await res.json();
			if (!res.ok || !result.success) {
				throw new Error(result.error || "Sign-in denied.");
			}
			goto("/admin");
		} catch (err) {
			error = err instanceof Error ? err.message : "Google Sign-In failed.";
		} finally {
			loading = false;
		}
	}
</script>

<div class="min-h-screen bg-maroon-950 flex items-center justify-center p-6">
	<div class="w-full max-w-md rounded-2xl border border-maroon-800 bg-maroon-900/80 p-8 shadow-2xl space-y-6">
		<div class="text-center space-y-2">
			<div class="w-12 h-12 rounded-full bg-gold-600/20 border border-gold-500/40 flex items-center justify-center mx-auto">
				<ShieldCheck class="w-6 h-6 text-gold-300" />
			</div>
			<h1 class="font-display text-2xl text-gold-200">Swetaranyam Admin</h1>
			<p class="text-sm text-amber-100/75">
				Sign in with an authorized Google account to manage website content, contact inquiries, and analytics.
			</p>
		</div>

		{#if !data.isAdminConfigured}
			<div class="rounded-lg border border-amber-500/40 bg-amber-950/50 p-3 text-xs text-amber-100 space-y-1">
				<p class="font-semibold text-amber-200">Server setup pending</p>
				<p>
					Add <code>FIREBASE_SERVICE_ACCOUNT_KEY</code> and <code>ADMIN_EMAILS</code> in Vercel environment variables, then redeploy.
				</p>
			</div>
		{/if}

		{#if error}
			<div class="rounded-lg border border-red-500/40 bg-red-950/40 p-3 text-xs text-red-200">
				{error}
			</div>
		{/if}

		<button
			type="button"
			disabled={loading}
			on:click={handleGoogleLogin}
			class="w-full flex items-center justify-center gap-3 rounded-xl bg-white text-gray-900 font-semibold px-4 py-3 hover:bg-gray-100 disabled:opacity-60 transition-colors"
		>
			{#if loading}
				<Loader2 class="w-5 h-5 animate-spin" />
				<span>Signing in...</span>
			{:else}
				<svg class="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
					<path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
					<path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/>
					<path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/>
					<path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
				</svg>
				<span>Sign in with Google</span>
			{/if}
		</button>

		<div class="text-center">
			<a href="/" class="text-xs text-gold-300/80 hover:text-gold-200 underline underline-offset-4">
				← Back to website
			</a>
		</div>
	</div>
</div>
