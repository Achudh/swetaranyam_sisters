<script lang="ts">
	import { onMount } from "svelte";
	import type { Component } from "svelte";
	import Layout from "$lib/components/layout/Layout.svelte";
	import { dev } from "$app/environment";
	import { injectAnalytics } from "@vercel/analytics/sveltekit";

	let showVeil = false;
	let VeilComponent: Component<{ on?: unknown }> | null = null;

	onMount(async () => {
		const params = new URLSearchParams(window.location.search);
		if (params.get("reveal") === "true") {
			const mod = await import("$lib/components/ui/Veil.svelte");
			VeilComponent = mod.default;
			showVeil = true;
		}
	});

	injectAnalytics({ mode: dev ? "development" : "production" });
</script>

<Layout>
	{#if showVeil && VeilComponent}
		<svelte:component this={VeilComponent} on:end={() => (showVeil = false)} />
	{:else}
		<slot />
	{/if}
</Layout>
<!-- <script>
	import Veil from '$lib/components/ui/Veil.svelte';
	let showVeil = false;
  
	if (typeof window !== 'undefined') {
	  const params = new URLSearchParams(window.location.search);
	  showVeil = params.get('reveal') === 'true';
	}
  </script>
  
  {#if showVeil}
	<Veil on:end={() => (showVeil = false)} />
  {/if}
  
  <slot />
   -->