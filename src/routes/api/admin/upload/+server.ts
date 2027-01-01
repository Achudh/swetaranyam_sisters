import { json, type RequestHandler } from '@sveltejs/kit';
import { put } from '@vercel/blob';
import { env } from '$env/dynamic/private';
import { requireAdmin } from '$lib/server/auth';

const ALLOWED_FOLDERS = new Set(['performances', 'gallery', 'media', 'hero', 'about']);
const MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MB safety cap (client resizes to WebP first)

export const POST: RequestHandler = async ({ request, locals }) => {
	requireAdmin(locals);

	const token = env.BLOB_READ_WRITE_TOKEN?.trim();
	if (!token) {
		return json(
			{
				error:
					'Vercel Blob is not connected yet. Create a free Blob store in Vercel Storage and connect it to this project (adds BLOB_READ_WRITE_TOKEN).'
			},
			{ status: 503 }
		);
	}

	const formData = await request.formData();
	const rawFolder = String(formData.get('folder') ?? 'gallery').trim();
	const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : 'gallery';
	const file = formData.get('file');
	const thumb = formData.get('thumb');

	if (!(file instanceof File) || file.size === 0) {
		return json({ error: 'No image file provided.' }, { status: 400 });
	}
	if (file.size > MAX_FILE_BYTES) {
		return json({ error: 'Image is too large (max 4 MB after WebP compression).' }, { status: 400 });
	}
	if (!file.type.startsWith('image/')) {
		return json({ error: 'Only image uploads are allowed.' }, { status: 400 });
	}

	const stamp = Date.now();
	const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, '-').toLowerCase();

	try {
		const mainBlob = await put(`${folder}/${stamp}-${safeName}`, file, {
			access: 'public',
			token,
			contentType: file.type
		});

		let thumbUrl: string | undefined;
		if (thumb instanceof File && thumb.size > 0 && thumb.size <= MAX_FILE_BYTES && thumb.type.startsWith('image/')) {
			const safeThumbName = thumb.name.replace(/[^a-zA-Z0-9._-]+/g, '-').toLowerCase();
			const thumbBlob = await put(`${folder}/thumbs/${stamp}-${safeThumbName}`, thumb, {
				access: 'public',
				token,
				contentType: thumb.type
			});
			thumbUrl = thumbBlob.url;
		}

		return json({ url: mainBlob.url, thumbUrl });
	} catch (err) {
		console.error('Vercel Blob upload error:', err);
		return json({ error: 'Failed to upload image to Vercel Blob.' }, { status: 500 });
	}
};
