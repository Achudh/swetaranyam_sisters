/// <reference types="@sveltejs/kit" />
/// <reference types="vite/client" />

declare global {
	namespace App {
		interface AdminSessionUser {
			uid: string;
			email: string;
			name: string;
			picture: string;
			isBootstrap: boolean;
		}

		interface Locals {
			user: AdminSessionUser | null;
		}
	}
}

export {};
