import { json, type RequestHandler } from '@sveltejs/kit';
import { FieldValue } from 'firebase-admin/firestore';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { getAdminDb } from '$lib/server/firebaseAdmin';
import { recordAnalyticsEvent } from '$lib/server/analytics';
import { db as clientFallbackDb } from '$lib/server/firebase';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const POST: RequestHandler = async ({ request }) => {
	try {
		const payload = await request.json();
		const { name, email, organization, phone, message, website } = payload ?? {};

		// Honeypot anti-spam trap (silently accept bots)
		if (website && String(website).trim().length > 0) {
			return json({ success: true });
		}

		const cleanName = String(name ?? '').trim().slice(0, 120);
		const cleanEmail = String(email ?? '').trim().slice(0, 160);
		const cleanOrg = organization ? String(organization).trim().slice(0, 160) : '';
		const cleanPhone = phone ? String(phone).trim().slice(0, 40) : '';
		const cleanMessage = String(message ?? '').trim().slice(0, 4000);

		if (!cleanName || !cleanEmail || !cleanMessage) {
			return json(
				{ success: false, error: 'Name, email, and message are required.' },
				{ status: 400 }
			);
		}

		if (!EMAIL_RE.test(cleanEmail)) {
			return json(
				{ success: false, error: 'Please enter a valid email address.' },
				{ status: 400 }
			);
		}

		const adminDb = getAdminDb();
		if (adminDb) {
			await adminDb.collection('contact_submissions').add({
				name: cleanName,
				email: cleanEmail,
				organization: cleanOrg,
				phone: cleanPhone,
				message: cleanMessage,
				status: 'new',
				notes: '',
				createdAt: FieldValue.serverTimestamp(),
				updatedAt: FieldValue.serverTimestamp()
			});
			await recordAnalyticsEvent('contact_submit').catch(() => {});
		} else {
			// Temporary fallback before FIREBASE_SERVICE_ACCOUNT_KEY is added
			await addDoc(collection(clientFallbackDb, 'contact_submissions'), {
				name: cleanName,
				email: cleanEmail,
				organization: cleanOrg,
				phone: cleanPhone,
				message: cleanMessage,
				status: 'new',
				notes: '',
				createdAt: serverTimestamp()
			});
		}

		return json({ success: true });
	} catch (err) {
		console.error('Firestore write error:', err);
		return json(
			{ success: false, error: 'Failed to store message. Please try again later.' },
			{ status: 500 }
		);
	}
};
