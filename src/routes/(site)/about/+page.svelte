<script lang="ts">
	import { fade } from "svelte/transition";
	import type { PageData } from "./$types";

	export let data: PageData;
	$: about = data.about;
</script>

<svelte:head>
	<title>About | Swetaranyam Sisters</title>
	<meta
		name="description"
		content="Learn about the musical journey, training, and achievements of Dr. R Nithya & Dr. R Vidya - acclaimed Carnatic vocalists."
	/>
</svelte:head>

<!-- Hero Section -->
<section class="relative overflow-hidden">
	<img
		src={about.heroImage}
		alt=""
		aria-hidden="true"
		class="absolute inset-0 w-full h-full object-cover"
		style="object-position: center 35%;"
		fetchpriority="high"
		decoding="async"
	/>
	<div
		class="absolute inset-0 bg-gradient-to-b from-maroon-600/20 via-maroon-700/90 via-maroon-900/80 to-maroon-900"
	></div>
	<div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
		<div class="text-center pt-16">
			<h1
				class="font-display text-4xl sm:text-5xl lg:text-6xl leading-tight text-gold-200 mx-6"
				in:fade={{ delay: 200 }}
			>
				{about.heroTitle}
			</h1>
			<p
				class="text-xl text-amber-100/90 max-w-3xl mx-auto mt-4"
				in:fade={{ delay: 400 }}
			>
				{about.heroSubtitle}
			</p>
		</div>
	</div>
</section>

<!-- Training & Education Section -->
<section class="py-16 bg-maroon-800/40">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="grid lg:grid-cols-2 gap-8 lg:gap-16 items-start">
			<div in:fade={{ delay: 200 }}>
				<h2 class="font-display text-3xl text-gold-200 mb-8">
					{about.trainingTitle}
				</h2>
				<div class="space-y-8">
					{#each about.trainingItems as item}
						<div class="border-l-4 border-gold-600 pl-6">
							<h3 class="font-semibold text-amber-100 text-lg mb-1">
								{item.title}
							</h3>
							<p class="text-amber-100/85">
								{item.body}
							</p>
						</div>
					{/each}
				</div>
			</div>

			<div class="mt-8 lg:mt-0" in:fade={{ delay: 400 }}>
				<div class="rounded-2xl border border-maroon-700 bg-maroon-900/60 p-8">
					<h3 class="font-display text-xl text-gold-200 mb-6">
						{about.rareTitle}
					</h3>
					<div class="space-y-6">
						{#each about.rareItems as item}
							<div class="flex items-start gap-4">
								<div class="bullet-point"></div>
								<p class="text-amber-100/85">{item.text}</p>
							</div>
						{/each}
					</div>
				</div>
			</div>
		</div>
	</div>
</section>

<!-- Performance Experience Section -->
<section class="py-16">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="text-center mb-12" in:fade={{ delay: 200 }}>
			<h2 class="font-display text-3xl text-gold-200 mb-4">
				{about.experienceTitle}
			</h2>
			<p class="text-xl text-amber-100/90 max-w-3xl mx-auto">
				{about.experienceSubtitle}
			</p>
		</div>

		<div class="grid md:grid-cols-2 gap-8" in:fade={{ delay: 400 }}>
			<div class="rounded-2xl border border-maroon-700 bg-maroon-800/60 p-8">
				<h3 class="font-display text-xl text-gold-200 mb-4">
					{about.nationalTitle}
				</h3>
				<p class="text-amber-100/85 mb-4">{about.nationalIntro}</p>
				<span class="text-amber-100/85">{about.nationalVenues}</span>
			</div>

			<div class="rounded-2xl border border-maroon-700 bg-maroon-800/60 p-8">
				<h3 class="font-display text-xl text-gold-200 mb-4">
					{about.internationalTitle}
				</h3>
				<p class="text-amber-100/85 mb-4">{about.internationalBody}</p>
			</div>
		</div>
	</div>
</section>

<!-- Academic & Educational Contributions -->
<section class="py-16 bg-maroon-800/40">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="grid lg:grid-cols-2 gap-12 items-center">
			<div in:fade={{ delay: 200 }}>
				<h2 class="font-display text-3xl text-gold-200 mb-6">
					{about.academicTitle}
				</h2>
				<div class="space-y-6">
					{#each about.academicItems as item}
						<div class="border-l-4 border-gold-600 pl-6">
							<h3 class="font-semibold text-amber-100 text-lg">{item.title}</h3>
							<p class="mt-2 text-amber-100/85">{item.body}</p>
						</div>
					{/each}
				</div>
			</div>

			<div class="text-center" in:fade={{ delay: 400 }}>
				<div class="rounded-2xl border border-maroon-700 bg-maroon-900/60 p-8">
					<h3 class="font-display text-2xl text-gold-200 mb-4">
						{about.teachingCardTitle}
					</h3>
					<p class="text-amber-100/85 text-lg">
						{about.teachingCardBody}
					</p>
					<div class="mt-6">
						<a
							href="/teaching"
							class="inline-flex items-center gap-2 rounded-full bg-gold-600 text-maroon-900 px-6 py-3 font-semibold hover:bg-gold-500 transition-colors"
						>
							Learn More About Classes
						</a>
					</div>
				</div>
			</div>
		</div>
	</div>
</section>

<!-- Research Section -->
<section class="py-16">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="text-center mb-12" in:fade={{ delay: 200 }}>
			<h2 class="font-display text-3xl text-gold-200 mb-4">
				{about.researchTitle}
			</h2>
			<p class="text-xl text-amber-100/90 max-w-3xl mx-auto">
				{about.researchSubtitle}
			</p>
		</div>

		<div class="grid md:grid-cols-2 gap-8" in:fade={{ delay: 400 }}>
			<a
				href="/raagas"
				class="group rounded-2xl border border-maroon-700 bg-maroon-800/60 p-8 hover:bg-maroon-800 transition-colors"
			>
				<h3 class="font-display text-xl text-gold-200 mb-4 group-hover:text-gold-100">
					{about.ragaCardTitle}
				</h3>
				<p class="text-amber-100/85 mb-4">{about.ragaCardBody}</p>
				<span class="text-gold-400 group-hover:text-gold-300">Explore Research →</span>
			</a>

			<a
				href="/compositions"
				class="group rounded-2xl border border-maroon-700 bg-maroon-800/60 p-8 hover:bg-maroon-800 transition-colors"
			>
				<h3 class="font-display text-xl text-gold-200 mb-4 group-hover:text-gold-100">
					{about.composerCardTitle}
				</h3>
				<p class="text-amber-100/85 mb-4">{about.composerCardBody}</p>
				<span class="text-gold-400 group-hover:text-gold-300">Explore Research →</span>
			</a>
		</div>
	</div>
</section>

<!-- Call to Action -->
<section class="py-16 bg-maroon-800/40">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center" in:fade={{ delay: 200 }}>
		<h2 class="font-display text-3xl text-gold-200 mb-4">{about.ctaTitle}</h2>
		<p class="text-xl text-amber-100/90 mb-8 max-w-3xl mx-auto">{about.ctaBody}</p>
		<div class="flex flex-wrap justify-center gap-4">
			<a
				href="/contact"
				class="inline-flex items-center gap-2 rounded-full bg-gold-600 text-maroon-900 px-6 py-3 font-semibold hover:bg-gold-500 transition-colors"
			>
				Book a Performance
			</a>
			<a
				href="/teaching"
				class="inline-flex items-center gap-2 rounded-full border border-gold-600 text-gold-200 px-6 py-3 font-semibold hover:bg-maroon-800/60 transition-colors"
			>
				Learn Carnatic Music
			</a>
			<a
				href="/research"
				class="inline-flex items-center gap-2 rounded-full border border-gold-600 text-gold-200 px-6 py-3 font-semibold hover:bg-maroon-800/60 transition-colors"
			>
				Explore Research
			</a>
		</div>
	</div>
</section>

<style>
	.transition-colors {
		transition: all 0.2s ease-in-out;
	}

	.bullet-point {
		width: 12px;
		height: 12px;
		background-color: #fbbf24;
		border-radius: 50%;
		margin-top: 8px;
		flex-shrink: 0;
	}
</style>
