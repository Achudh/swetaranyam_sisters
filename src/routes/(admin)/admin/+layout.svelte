<script lang="ts">
	import { page } from "$app/stores";
	import { goto } from "$app/navigation";
	import {
		LayoutDashboard,
		Mail,
		BarChart3,
		Calendar,
		Image as ImageIcon,
		Film,
		Layers,
		UserRound,
		GraduationCap,
		BookOpen,
		MessageSquareQuote,
		ShieldCheck,
		LogOut,
		ExternalLink,
		Menu,
		X,
	} from "lucide-svelte";
	import type { LayoutData } from "./$types";

	export let data: LayoutData;
	let sidebarOpen = false;

	const cmsLinks = [
		{ href: "/admin/performances", label: "Performances", icon: Calendar },
		{ href: "/admin/gallery", label: "Gallery", icon: ImageIcon },
		{ href: "/admin/media", label: "Media & Albums", icon: Film },
		{ href: "/admin/hero", label: "Hero Images", icon: Layers },
		{ href: "/admin/about", label: "About", icon: UserRound },
		{ href: "/admin/teaching", label: "Teaching", icon: GraduationCap },
		{ href: "/admin/research", label: "Research", icon: BookOpen },
		{ href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote },
	];

	$: currentPath = $page.url.pathname;
	$: isLoginPage = currentPath === "/admin/login";

	async function handleSignOut() {
		await fetch("/api/auth/session", { method: "DELETE" });
		goto("/admin/login");
	}
</script>

<svelte:head>
	<title>Admin Panel | Swetaranyam Sisters</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

{#if isLoginPage}
	<slot />
{:else}
	<div class="min-h-screen bg-maroon-950 text-amber-50 flex">
		<!-- Mobile overlay -->
		{#if sidebarOpen}
			<button
				type="button"
				class="fixed inset-0 z-30 bg-black/60 lg:hidden"
				on:click={() => (sidebarOpen = false)}
				aria-label="Close sidebar"
			></button>
		{/if}

		<!-- Sidebar -->
		<aside
			class="fixed lg:sticky top-0 left-0 z-40 h-screen w-64 shrink-0 bg-maroon-900 border-r border-maroon-800 flex flex-col transition-transform duration-200 {sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}"
		>
			<div class="flex items-center justify-between px-5 py-4 border-b border-maroon-800">
				<a href="/admin" class="font-display text-lg text-gold-200 tracking-wide">
					Swetaranyam Admin
				</a>
				<button
					type="button"
					class="lg:hidden text-amber-100/70 hover:text-gold-200"
					on:click={() => (sidebarOpen = false)}
					aria-label="Close menu"
				>
					<X class="w-5 h-5" />
				</button>
			</div>

			<nav class="flex-1 overflow-y-auto px-3 py-4 space-y-6">
				<div class="space-y-1">
					<a
						href="/admin"
						on:click={() => (sidebarOpen = false)}
						class="flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors {currentPath === '/admin' ? 'bg-gold-600 text-maroon-950 font-semibold' : 'text-amber-100/80 hover:bg-maroon-800 hover:text-gold-200'}"
					>
						<LayoutDashboard class="w-4 h-4" />
						<span>Dashboard</span>
					</a>
					<a
						href="/admin/contacts"
						on:click={() => (sidebarOpen = false)}
						class="flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors {currentPath.startsWith('/admin/contacts') ? 'bg-gold-600 text-maroon-950 font-semibold' : 'text-amber-100/80 hover:bg-maroon-800 hover:text-gold-200'}"
					>
						<span class="flex items-center gap-3">
							<Mail class="w-4 h-4" />
							<span>Contacts</span>
						</span>
						{#if data.counts && data.counts.contactsNew > 0}
							<span class="text-[11px] font-bold px-2 py-0.5 rounded-full {currentPath.startsWith('/admin/contacts') ? 'bg-maroon-900 text-gold-200' : 'bg-gold-600 text-maroon-950'}">
								{data.counts.contactsNew}
							</span>
						{/if}
					</a>
					<a
						href="/admin/analytics"
						on:click={() => (sidebarOpen = false)}
						class="flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors {currentPath.startsWith('/admin/analytics') ? 'bg-gold-600 text-maroon-950 font-semibold' : 'text-amber-100/80 hover:bg-maroon-800 hover:text-gold-200'}"
					>
						<BarChart3 class="w-4 h-4" />
						<span>Analytics</span>
					</a>
				</div>

				<div>
					<p class="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-amber-100/45">
						Website Content
					</p>
					<div class="space-y-1">
						{#each cmsLinks as item}
							{@const active = currentPath.startsWith(item.href)}
							<a
								href={item.href}
								on:click={() => (sidebarOpen = false)}
								class="flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors {active ? 'bg-gold-600 text-maroon-950 font-semibold' : 'text-amber-100/80 hover:bg-maroon-800 hover:text-gold-200'}"
							>
								<svelte:component this={item.icon} class="w-4 h-4" />
								<span>{item.label}</span>
							</a>
						{/each}
					</div>
				</div>

				<div>
					<p class="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-amber-100/45">
						Settings
					</p>
					<div class="space-y-1">
						<a
							href="/admin/admins"
							on:click={() => (sidebarOpen = false)}
							class="flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors {currentPath.startsWith('/admin/admins') ? 'bg-gold-600 text-maroon-950 font-semibold' : 'text-amber-100/80 hover:bg-maroon-800 hover:text-gold-200'}"
						>
							<ShieldCheck class="w-4 h-4" />
							<span>Admin Users</span>
						</a>
						<a
							href="/"
							target="_blank"
							rel="noopener noreferrer"
							class="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-amber-100/80 hover:bg-maroon-800 hover:text-gold-200 transition-colors"
						>
							<ExternalLink class="w-4 h-4" />
							<span>View Live Site</span>
						</a>
					</div>
				</div>
			</nav>

			{#if data.user}
				<div class="border-t border-maroon-800 p-4 space-y-3">
					<div class="flex items-center gap-3">
						{#if data.user.picture}
							<img
								src={data.user.picture}
								alt={data.user.name}
								class="w-8 h-8 rounded-full border border-gold-500/40"
								referrerpolicy="no-referrer"
							/>
						{/if}
						<div class="min-w-0">
							<p class="text-xs font-medium text-amber-50 truncate">{data.user.name}</p>
							<p class="text-[11px] text-amber-100/60 truncate">{data.user.email}</p>
						</div>
					</div>
					<button
						type="button"
						on:click={handleSignOut}
						class="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-maroon-700 bg-maroon-950/60 px-3 py-2 text-xs font-medium text-amber-100/80 hover:bg-maroon-800 hover:text-gold-200 transition-colors"
					>
						<LogOut class="w-3.5 h-3.5" />
						<span>Sign Out</span>
					</button>
				</div>
			{/if}
		</aside>

		<!-- Main content -->
		<div class="flex-1 min-w-0 flex flex-col">
			<header class="lg:hidden sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-maroon-900/95 backdrop-blur border-b border-maroon-800">
				<button
					type="button"
					on:click={() => (sidebarOpen = true)}
					class="text-gold-200"
					aria-label="Open menu"
				>
					<Menu class="w-6 h-6" />
				</button>
				<span class="font-display text-base text-gold-200">Swetaranyam Admin</span>
				<span class="w-6"></span>
			</header>

			<main class="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
				{#if data.missingEnvVars.length > 0}
					<div class="mb-6 rounded-xl border border-amber-500/40 bg-amber-950/40 p-4 text-sm text-amber-100">
						<p class="font-semibold text-amber-200 mb-1">Setup incomplete — missing environment variables:</p>
						<p class="text-xs text-amber-100/80">
							{data.missingEnvVars.join(", ")}. See <code>docs/ADMIN_SETUP.md</code> for setup steps.
						</p>
					</div>
				{/if}

				<slot />
			</main>
		</div>
	</div>
{/if}
