<script lang="ts">
	import { Upload, X, Loader2 } from "lucide-svelte";
	import { uploadOptimizedImage } from "$lib/client/imageUpload";

	export let label = "Image";
	export let value = "";
	export let thumbValue = "";
	export let folder = "gallery";
	export let maxWidth = 1400;
	export let generateThumb = false;

	let uploading = false;
	let error = "";
	let fileInput: HTMLInputElement | null = null;

	async function handleFileChange(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;

		uploading = true;
		error = "";
		try {
			const res = await uploadOptimizedImage(file, {
				folder,
				maxWidth,
				generateThumb,
			});
			value = res.url;
			if (generateThumb && res.thumbUrl) {
				thumbValue = res.thumbUrl;
			}
		} catch (err) {
			error = err instanceof Error ? err.message : "Upload failed.";
		} finally {
			uploading = false;
			if (fileInput) fileInput.value = "";
		}
	}
</script>

<div class="space-y-2">
	<label class="block text-sm font-medium text-gold-200">{label}</label>

	<div class="flex flex-col sm:flex-row gap-3 items-start">
		{#if value}
			<div class="relative shrink-0">
				<img
					src={thumbValue || value}
					alt="Preview"
					class="w-24 h-24 rounded-lg object-cover border border-maroon-700 bg-maroon-950"
				/>
				<button
					type="button"
					on:click={() => {
						value = "";
						if (generateThumb) thumbValue = "";
					}}
					class="absolute -top-2 -right-2 rounded-full bg-red-600 text-white p-1 hover:bg-red-500"
					aria-label="Clear image"
				>
					<X class="w-3.5 h-3.5" />
				</button>
			</div>
		{/if}

		<div class="flex-1 w-full space-y-2">
			<input
				type="text"
				bind:value
				placeholder="Paste image URL or upload below"
				class="w-full rounded-lg bg-maroon-950/70 border border-maroon-700 px-3 py-2 text-sm text-amber-50 placeholder:text-amber-50/40 focus:outline-none focus:ring-2 focus:ring-gold-500/70"
			/>

			{#if generateThumb}
				<input
					type="text"
					bind:value={thumbValue}
					placeholder="Thumbnail URL (auto-generated on upload)"
					class="w-full rounded-lg bg-maroon-950/70 border border-maroon-700 px-3 py-1.5 text-xs text-amber-50/80 placeholder:text-amber-50/40 focus:outline-none focus:ring-2 focus:ring-gold-500/70"
				/>
			{/if}

			<div class="flex items-center gap-3">
				<label
					class="inline-flex items-center gap-2 rounded-lg border border-gold-600/60 bg-maroon-800 px-3 py-1.5 text-xs font-medium text-gold-200 hover:bg-maroon-700 cursor-pointer transition-colors"
				>
					{#if uploading}
						<Loader2 class="w-3.5 h-3.5 animate-spin" />
						<span>Optimizing & uploading...</span>
					{:else}
						<Upload class="w-3.5 h-3.5" />
						<span>Upload WebP</span>
					{/if}
					<input
						bind:this={fileInput}
						type="file"
						accept="image/*"
						class="hidden"
						disabled={uploading}
						on:change={handleFileChange}
					/>
				</label>
				<span class="text-[11px] text-amber-100/50">
					Auto-resized to WebP ({maxWidth}px max{generateThumb ? " + 640px thumb" : ""})
				</span>
			</div>

			{#if error}
				<p class="text-xs text-red-400">{error}</p>
			{/if}
		</div>
	</div>
</div>
