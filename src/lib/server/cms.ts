import { getAdminDb } from './firebaseAdmin';
import {
	performances as defaultPerformances,
	albums as defaultAlbums,
	mediaItems as defaultMediaItems,
	teachingPrograms as defaultTeaching,
	researchWorks as defaultResearch,
	testimonials as defaultTestimonials
} from '$lib/data';
import {
	defaultAboutContent,
	defaultGalleryImages,
	defaultHeroSlides
} from '$lib/data/defaults';
import type {
	AboutContent,
	Album,
	GalleryImage,
	HeroSlide,
	MediaItem,
	Performance,
	ResearchWork,
	TeachingProgram,
	Testimonial
} from '$lib/types';

export const CMS_COLLECTIONS = {
	performances: 'performances',
	gallery: 'gallery_images',
	media: 'media_items',
	hero: 'hero_slides',
	teaching: 'teaching_programs',
	research: 'research_works',
	testimonials: 'testimonials'
} as const;

export type CmsCollectionSlug = keyof typeof CMS_COLLECTIONS;

export function isCmsCollectionSlug(value: string): value is CmsCollectionSlug {
	return value in CMS_COLLECTIONS;
}

async function readCollection<T>(collectionName: string, fallback: T[]): Promise<T[]> {
	const db = getAdminDb();
	if (!db) return fallback;

	try {
		const snap = await db.collection(collectionName).get();
		if (snap.empty) return fallback;
		return snap.docs.map((doc) => ({ id: doc.id, ...(doc.data() as object) })) as T[];
	} catch (err) {
		console.error(`Firestore read failed for ${collectionName}, using defaults:`, err);
		return fallback;
	}
}

export async function getPerformances(): Promise<Performance[]> {
	const items = await readCollection<Performance>(
		CMS_COLLECTIONS.performances,
		defaultPerformances
	);
	return [...items].sort(
		(a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
	);
}

export async function getGalleryImages(): Promise<GalleryImage[]> {
	const items = await readCollection<GalleryImage>(
		CMS_COLLECTIONS.gallery,
		defaultGalleryImages
	);
	return [...items].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
}

export async function getMediaItems(): Promise<(MediaItem | Album)[]> {
	const fallback = [...defaultAlbums, ...defaultMediaItems];
	const items = await readCollection<MediaItem | Album>(CMS_COLLECTIONS.media, fallback);
	return [...items].sort(
		(a, b) => new Date(b.releaseDate || 0).getTime() - new Date(a.releaseDate || 0).getTime()
	);
}

export async function getHeroSlides(): Promise<HeroSlide[]> {
	const items = await readCollection<HeroSlide>(CMS_COLLECTIONS.hero, defaultHeroSlides);
	return [...items].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
}

export async function getAboutContent(): Promise<AboutContent> {
	const db = getAdminDb();
	if (!db) return defaultAboutContent;

	try {
		const doc = await db.collection('site_settings').doc('about').get();
		if (!doc.exists) return defaultAboutContent;
		return { ...defaultAboutContent, ...(doc.data() as Partial<AboutContent>) };
	} catch (err) {
		console.error('Firestore read failed for site_settings/about, using defaults:', err);
		return defaultAboutContent;
	}
}

export async function getTeachingPrograms(): Promise<TeachingProgram[]> {
	const items = await readCollection<TeachingProgram & { order?: number }>(
		CMS_COLLECTIONS.teaching,
		defaultTeaching
	);
	const rank: Record<string, number> = { beginner: 0, intermediate: 1, advanced: 2 };
	return [...items].sort(
		(a, b) => (a.order ?? rank[a.level] ?? 99) - (b.order ?? rank[b.level] ?? 99)
	);
}

export async function getResearchWorks(): Promise<ResearchWork[]> {
	const items = await readCollection<ResearchWork & { order?: number }>(
		CMS_COLLECTIONS.research,
		defaultResearch
	);
	return [...items].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
}

export async function getTestimonials(): Promise<Testimonial[]> {
	const items = await readCollection<Testimonial>(
		CMS_COLLECTIONS.testimonials,
		defaultTestimonials
	);
	return [...items].sort(
		(a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
	);
}

export async function getCollectionCounts(): Promise<Record<string, number>> {
	const db = getAdminDb();
	if (!db) {
		return {
			performances: defaultPerformances.length,
			gallery: defaultGalleryImages.length,
			media: defaultAlbums.length + defaultMediaItems.length,
			hero: defaultHeroSlides.length,
			about: 1,
			teaching: defaultTeaching.length,
			research: defaultResearch.length,
			testimonials: defaultTestimonials.length,
			contactsNew: 0,
			contactsTotal: 0
		};
	}

	const [
		performancesSnap,
		gallerySnap,
		mediaSnap,
		heroSnap,
		aboutDoc,
		teachingSnap,
		researchSnap,
		testimonialsSnap,
		contactsSnap
	] = await Promise.all([
		db.collection(CMS_COLLECTIONS.performances).count().get(),
		db.collection(CMS_COLLECTIONS.gallery).count().get(),
		db.collection(CMS_COLLECTIONS.media).count().get(),
		db.collection(CMS_COLLECTIONS.hero).count().get(),
		db.collection('site_settings').doc('about').get(),
		db.collection(CMS_COLLECTIONS.teaching).count().get(),
		db.collection(CMS_COLLECTIONS.research).count().get(),
		db.collection(CMS_COLLECTIONS.testimonials).count().get(),
		db.collection('contact_submissions').select('status').get()
	]);

	let contactsNew = 0;
	for (const d of contactsSnap.docs) {
		const status = d.data().status;
		if (!status || status === 'new') contactsNew++;
	}

	return {
		performances: performancesSnap.data().count,
		gallery: gallerySnap.data().count,
		media: mediaSnap.data().count,
		hero: heroSnap.data().count,
		about: aboutDoc.exists ? 1 : 0,
		teaching: teachingSnap.data().count,
		research: researchSnap.data().count,
		testimonials: testimonialsSnap.data().count,
		contactsNew,
		contactsTotal: contactsSnap.size
	};
}

export async function seedDefaultsIfEmpty(): Promise<Record<string, number>> {
	const db = getAdminDb();
	if (!db) throw new Error('Firebase Admin is not configured.');

	const seeded: Record<string, number> = {};

	const entries: Array<{ name: string; items: Array<{ id: string } & Record<string, unknown>> }> = [
		{
			name: CMS_COLLECTIONS.performances,
			items: defaultPerformances.map((item) => ({ ...item }))
		},
		{
			name: CMS_COLLECTIONS.gallery,
			items: defaultGalleryImages.map((item) => ({ ...item }))
		},
		{
			name: CMS_COLLECTIONS.media,
			items: [...defaultAlbums, ...defaultMediaItems].map((item) => ({ ...item }))
		},
		{
			name: CMS_COLLECTIONS.hero,
			items: defaultHeroSlides.map((item) => ({ ...item }))
		},
		{
			name: CMS_COLLECTIONS.teaching,
			items: defaultTeaching.map((item, idx) => ({ ...item, order: idx }))
		},
		{
			name: CMS_COLLECTIONS.research,
			items: defaultResearch.map((item, idx) => ({ ...item, order: idx }))
		},
		{
			name: CMS_COLLECTIONS.testimonials,
			items: defaultTestimonials.map((item) => ({ ...item }))
		}
	];

	for (const entry of entries) {
		const snap = await db.collection(entry.name).limit(1).get();
		if (snap.empty && entry.items.length > 0) {
			const batch = db.batch();
			for (const item of entry.items) {
				const { id, ...rest } = item;
				batch.set(db.collection(entry.name).doc(id), rest);
			}
			await batch.commit();
			seeded[entry.name] = entry.items.length;
		} else {
			seeded[entry.name] = 0;
		}
	}

	const aboutRef = db.collection('site_settings').doc('about');
	const aboutDoc = await aboutRef.get();
	if (!aboutDoc.exists) {
		await aboutRef.set(defaultAboutContent);
		seeded.about = 1;
	} else {
		seeded.about = 0;
	}

	return seeded;
}
