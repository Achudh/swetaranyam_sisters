import type { AboutContent, GalleryImage, HeroSlide } from '$lib/types';

export const defaultHeroSlides: HeroSlide[] = [
	{ id: '1', src: '/images/AKF_0036.webp', alt: 'Swetaranyam Sisters concert portrait 1', order: 0 },
	{ id: '2', src: '/images/AKF_0038.webp', alt: 'Swetaranyam Sisters concert portrait 2', order: 1 },
	{ id: '3', src: '/images/AKF_0013.webp', alt: 'Swetaranyam Sisters concert portrait 3', order: 2 },
	{ id: '4', src: '/images/AKF_0041.webp', alt: 'Swetaranyam Sisters concert portrait 4', order: 3 },
	{ id: '5', src: '/images/AKF_0015.webp', alt: 'Swetaranyam Sisters concert portrait 5', order: 4 }
];

export const defaultGalleryImages: GalleryImage[] = [
	{ id: '1', thumb: '/images/gallery/thumbs/BGS.webp', src: '/images/gallery/BGS.webp', alt: 'Performance at BGS', title: 'Performance at BGS', order: 0 },
	{ id: '2', thumb: '/images/gallery/thumbs/BVB.webp', src: '/images/gallery/BVB.webp', alt: 'Performance at BVB', title: 'Performance at BVB', order: 1 },
	{ id: '3', thumb: '/images/gallery/thumbs/CIMG0140.webp', src: '/images/gallery/CIMG0140.webp', alt: 'Concert Performance', title: 'Concert Performance', order: 2 },
	{ id: '4', thumb: '/images/gallery/thumbs/CIMG0141.webp', src: '/images/gallery/CIMG0141.webp', alt: 'Musical Performance', title: 'Musical Performance', order: 3 },
	{ id: '5', thumb: '/images/gallery/thumbs/CIMG0158.webp', src: '/images/gallery/CIMG0158.webp', alt: 'Stage Performance', title: 'Stage Performance', order: 4 },
	{ id: '6', thumb: '/images/gallery/thumbs/CIMG0884.webp', src: '/images/gallery/CIMG0884.webp', alt: 'Concert Stage', title: 'Concert Stage', order: 5 },
	{ id: '7', thumb: '/images/gallery/thumbs/CIMG0955.webp', src: '/images/gallery/CIMG0955.webp', alt: 'Musical Event', title: 'Musical Event', order: 6 },
	{ id: '8', thumb: '/images/gallery/thumbs/CIMG1951.webp', src: '/images/gallery/CIMG1951.webp', alt: 'Performance Moment', title: 'Performance Moment', order: 7 },
	{ id: '9', thumb: '/images/gallery/thumbs/CIMG1952.webp', src: '/images/gallery/CIMG1952.webp', alt: 'Concert Performance', title: 'Concert Performance', order: 8 },
	{ id: '10', thumb: '/images/gallery/thumbs/CIMG2047.webp', src: '/images/gallery/CIMG2047.webp', alt: 'Musical Performance', title: 'Musical Performance', order: 9 },
	{ id: '11', thumb: '/images/gallery/thumbs/CIMG2177.webp', src: '/images/gallery/CIMG2177.webp', alt: 'Stage Performance', title: 'Stage Performance', order: 10 },
	{ id: '12', thumb: '/images/gallery/thumbs/concert_image.webp', src: '/images/gallery/concert_image.webp', alt: 'Concert Image', title: 'Concert Image', order: 11 },
	{ id: '13', thumb: '/images/gallery/thumbs/DSC02765.webp', src: '/images/gallery/DSC02765.webp', alt: 'Performance Photo', title: 'Performance Photo', order: 12 },
	{ id: '14', thumb: '/images/gallery/thumbs/IMG_1418.webp', src: '/images/gallery/IMG_1418.webp', alt: 'Musical Event', title: 'Musical Event', order: 13 },
	{ id: '15', thumb: '/images/gallery/thumbs/IMG_1419.webp', src: '/images/gallery/IMG_1419.webp', alt: 'Concert Performance', title: 'Concert Performance', order: 14 },
	{ id: '16', thumb: '/images/gallery/thumbs/IMG_1435.webp', src: '/images/gallery/IMG_1435.webp', alt: 'Stage Performance', title: 'Stage Performance', order: 15 },
	{ id: '17', thumb: '/images/gallery/thumbs/NFS.webp', src: '/images/gallery/NFS.webp', alt: 'Performance at NFS', title: 'Performance at NFS', order: 16 }
];

export const defaultAboutContent: AboutContent = {
	heroTitle: 'About Swetaranyam Sisters',
	heroSubtitle: 'Dr. R Nithya & Dr. R Vidya - A journey through tradition, excellence, and dedication to Carnatic music',
	heroImage: '/images/AKF_0015.webp',
	trainingTitle: 'Musical Training & Education',
	trainingItems: [
		{
			title: 'Foundational Training',
			body: 'The Swetaranyam Sisters were initiated into the basic nuances and foundational techniques of Carnatic music by Smt. Lalitha Venkataramani (Grand-niece of Harikeshanallur Muthaiah Bhagavathar).'
		},
		{
			title: 'Advance Training',
			body: 'Later, they underwent intense training in Gurukulavasa for 17 years under Guru Thiruvengadu Sri A Jayaraman, establishing a deep foundation in classical music traditions. Since 2007, the artists have been undergoing advanced training under the renowned violinist Sangita Kalanidhi Sri R.K. Shriramkumar.'
		},
		{
			title: 'Mentorship by Legendary Masters',
			body: 'They also took advanced training under Sangita Kalanidhi, Padma Bhushan Dr. R.K. Srikantan.'
		}
	],
	rareTitle: 'Specialized Training in Rare Compositions',
	rareItems: [
		{ text: 'Rare compositions of Sri Muthuswami Dikshitar from Sangita Kala Acharya Smt. Kalpagam Swaminathan' },
		{ text: 'Rare kritis of Sri Thyagaraja from Sangita Kala Acharya Sri S. Rajam' },
		{ text: 'Bhajans and slokas from Smt. Kanaka Natarajan' }
	],
	experienceTitle: 'Performance Experience',
	experienceSubtitle: 'With over 25 years of experience, the Swetaranyam Sisters have graced prestigious venues and events',
	nationalTitle: 'National Performances',
	nationalIntro: 'They have performed extensively in Carnatic music concerts across Tamil Nadu and other states under prestigious banners such as:',
	nationalVenues: 'Sri Parthasarathy Swami Sabha, Brahma Gana Sabha, Sree Poornathrayeesa Temple(Kerala), etc.',
	internationalTitle: 'International Recognition',
	internationalBody: 'Internationally, they were a part of the Cleveland Thyagaraja Aradhana in the USA, commemorating the centenary celebration of Sangita Kalanidhi Madurai Shri Mani Iyer.',
	academicTitle: 'Academic & Educational Contributions',
	academicItems: [
		{
			title: 'Lecture-Demonstrations',
			body: 'They have participated in lecture-demonstrations during the December music season alongside eminent scholars.'
		},
		{
			title: 'Harikatha Accompaniment',
			body: 'Additionally, they have accompanied Harikatha performances by Dr. Premila Gurumurthy.'
		}
	],
	teachingCardTitle: 'Dedicated Teaching',
	teachingCardBody: 'As dedicated teachers, the Swetaranyam Sisters continue to train numerous students in Carnatic music both personally and institutionally.',
	researchTitle: 'Research Contributions',
	researchSubtitle: 'Beyond performance and teaching, the sisters have made significant contributions to Carnatic music research',
	ragaCardTitle: 'Rāga Research',
	ragaCardBody: 'Dr. R Nithya\'s doctoral research on "Development of rāga-s with special reference to Rāgalakṣaṇamu of Śāha Mahārāja"',
	composerCardTitle: 'Composer Research',
	composerCardBody: 'Dr. R Vidya\'s study on "Lesser known composers in Saṅgīta Sampradāya Pradarśini"',
	ctaTitle: 'Experience Their Artistry',
	ctaBody: 'Discover the depth of tradition, the beauty of innovation, and the passion for preservation that defines the Swetaranyam Sisters\' musical journey.'
};
