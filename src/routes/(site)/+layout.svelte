<script lang="ts">
	import { onMount } from "svelte";
	import { afterNavigate } from "$app/navigation";
	import type { Component } from "svelte";
	import Layout from "$lib/components/layout/Layout.svelte";
	import { trackEvent } from "$lib/client/analytics";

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

	afterNavigate(({ to }) => {
		if (to?.url.pathname) {
			trackEvent("pageview", { path: to.url.pathname });
		}
	});
</script>

<Layout>
	{#if showVeil && VeilComponent}
		<svelte:component this={VeilComponent} on:end={() => (showVeil = false)} />
	{:else}
		<slot />
	{/if}
</Layout>
