# Admin Panel Setup Guide

The admin panel lives at `/admin` and runs on a **100% free tier** stack:
- **Firebase Auth** (Google Sign-In, Spark plan: 50,000 MAUs free)
- **Cloud Firestore** (Spark plan: 1 GiB storage, 50k reads/day, 20k writes/day)
- **Vercel Blob** (Hobby plan: 1 GB storage, 10 GB transfer/month — chosen instead of Firebase Storage, which requires the Blaze billing plan)
- **Lightweight in-app analytics** in Firestore (`analytics_daily/{YYYY-MM-DD}`) + link to Vercel Web Analytics

---

## 1. Enable Google Sign-In in Firebase Console

1. Open your Firebase project in the [Firebase Console](https://console.firebase.google.com/).
2. Go to **Authentication → Sign-in method → Google → Enable**.
3. Select a support email and save.
4. Go to **Authentication → Settings → Authorized domains** and make sure all of these are listed:
   - `swetaranyamsisters.com`
   - `www.swetaranyamsisters.com`
   - `swetaranyam-sisters.vercel.app`
   - `localhost` (for local testing)

## 2. Generate a Firebase Admin Service Account Key

1. In Firebase Console, go to **Project settings → Service accounts**.
2. Click **Generate new private key** and download the JSON file.
3. Add it to **Vercel → Project Settings → Environment Variables** as:
   - **`FIREBASE_SERVICE_ACCOUNT_KEY`**: paste the full JSON content (or single-line minified JSON)
   *(Alternatively, you can set `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` individually.)*

## 3. Configure Allowed Admin Emails

Add this environment variable in Vercel:
- **`ADMIN_EMAILS`**: comma-separated list of bootstrap admin Google emails, e.g.:
  ```
  achudhk@gmail.com,nithya@example.com,vidya@example.com
  ```
Once signed in, bootstrap admins can also add or remove additional admin emails from **`/admin/admins`** (stored in the `admin_users` Firestore collection).

## 4. Create a Free Vercel Blob Store (for Image Uploads)

1. In your Vercel project dashboard, go to **Storage → Create Database / Store → Blob**.
2. Choose **Public** access and connect it to `swetaranyam-sisters` (Production, Preview, and Development).
3. Vercel automatically injects **`BLOB_READ_WRITE_TOKEN`**.

## 5. Lock Down Firestore Security Rules

Because every server route reads and writes through `firebase-admin`, direct browser access to Firestore is not needed.

Copy the rules from `firestore.rules` into **Firebase Console → Firestore Database → Rules** and click **Publish**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

## 6. Seed Initial Content (1 Click)

1. Redeploy after setting the environment variables above.
2. Visit `/admin` and sign in with an allowlisted Google account.
3. Click **Seed Defaults to Firestore** on the dashboard (idempotent — only populates empty collections).

---

## Environment Variables Summary

| Variable | Purpose |
| --- | --- |
| `VITE_FIREBASE_*` | Already configured — client-side Firebase Google Sign-In |
| `FIREBASE_SERVICE_ACCOUNT_KEY` | Server-side `firebase-admin` credentials (JSON string) |
| `ADMIN_EMAILS` | Comma-separated bootstrap admin Google emails |
| `BLOB_READ_WRITE_TOKEN` | Automatically added by Vercel when connecting a Blob store |
