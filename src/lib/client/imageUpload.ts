export interface UploadResult {
	url: string;
	thumbUrl?: string;
}

async function resizeToWebP(file: File, maxWidth: number, quality: number): Promise<Blob> {
	const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
	const scale = Math.min(1, maxWidth / bitmap.width);
	const width = Math.max(1, Math.round(bitmap.width * scale));
	const height = Math.max(1, Math.round(bitmap.height * scale));

	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext('2d');
	if (!ctx) throw new Error('Canvas 2D context unavailable');

	ctx.drawImage(bitmap, 0, 0, width, height);
	bitmap.close();

	return await new Promise<Blob>((resolve, reject) => {
		canvas.toBlob(
			(blob) => {
				if (blob) resolve(blob);
				else reject(new Error('Failed to encode WebP image'));
			},
			'image/webp',
			quality
		);
	});
}

export async function uploadOptimizedImage(
	file: File,
	options: { folder: string; maxWidth?: number; generateThumb?: boolean }
): Promise<UploadResult> {
	if (!file.type.startsWith('image/')) {
		throw new Error('Please choose a valid image file.');
	}

	const maxWidth = options.maxWidth ?? 1400;
	const mainBlob = await resizeToWebP(file, maxWidth, 0.82);

	const baseName = file.name
		.replace(/\.[^.]+$/, '')
		.toLowerCase()
		.replace(/[^a-z0-9-]+/g, '-')
		.replace(/^-|-$/g, '') || 'image';

	const formData = new FormData();
	formData.append('folder', options.folder);
	formData.append('file', new File([mainBlob], `${baseName}.webp`, { type: 'image/webp' }));

	if (options.generateThumb) {
		const thumbBlob = await resizeToWebP(file, 640, 0.78);
		formData.append('thumb', new File([thumbBlob], `${baseName}-thumb.webp`, { type: 'image/webp' }));
	}

	const res = await fetch('/api/admin/upload', {
		method: 'POST',
		body: formData
	});

	const data = await res.json();
	if (!res.ok || !data.url) {
		throw new Error(data.error || 'Image upload failed.');
	}

	return {
		url: data.url as string,
		thumbUrl: data.thumbUrl as string | undefined
	};
}
