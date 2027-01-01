import { getHeroSlides, getTestimonials } from '$lib/server/cms';
import type { PageServerLoad } from './$types';

export const prerender = false;
export const config = { isr: { expiration: 60 } };

export const load: PageServerLoad = async () => {
	const [heroSlides, testimonials] = await Promise.all([
		getHeroSlides(),
		getTestimonials()
	]);
	return { heroSlides, testimonials };
};
