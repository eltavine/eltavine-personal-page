import type { EmailParts } from "../lib/format.ts";

export const site = {
	description:
		"Eltavine builds Android security tools, network infrastructure, and local-first workspaces with clear signals and practical reliability.",
	locale: "en_US",
	ogImage: "/og.png",
	title: "Eltavine",
	url: "https://eltavine.com",
} as const;

export const themeColors = { dark: "#131313", light: "#ffffff" } as const;

export interface NavItem {
	href: `#${string}`;
	label: string;
}

export const navigation: readonly NavItem[] = [
	{ href: "#projects", label: "Projects" },
	{ href: "#about", label: "About" },
	{ href: "#stack", label: "Stack" },
	{ href: "#contact", label: "Contact" },
];

export const profile = {
	avatar: { src: "/eltavine-avatar-160.webp" },
	headline: "Android, Windows, native.",
	lead: "I build Android security tools, network infrastructure, and local-first workspaces with clear signals and practical reliability in mind.",
	name: "Eltavine",
	principles: ["Local checks", "Native probes", "Reliable systems"],
	role: "Software engineer",
	summary: "A compact portfolio of security tools, platform work, and the technologies behind them.",
	knowsAbout: [
		"Android security",
		"Native systems",
		"Network infrastructure",
		"Cross-platform applications",
		"Device automation",
		"Backend systems",
		"Product platforms",
	],
} as const;

export const contact = {
	emailParts: { domain: "eltavine", tld: "com", user: "me" } satisfies EmailParts,
	fingerprint: "46CC2913C0B6460FF498DE6009E517BD5F0084C8",
	githubLabel: "github.com/eltavine",
	githubUrl: "https://github.com/eltavine/",
	keyId: "09E517BD5F0084C8",
	publicKeyUrl: "/eltavine-public-key.asc",
} as const;

/** A source for the stack cross-reference that is not a project. */
export const thisSite = {
	stack: ["astro", "typescript", "javascript", "vite", "pnpm", "cloudflare"],
	title: "This site",
} as const satisfies { stack: string[]; title: string };

export interface SectionCopy {
	label: string;
	lead: string;
}

export const sections = {
	about: {
		label: "About",
		lead: "This is the short version of who I am, plus the rules I keep coming back to.",
	},
	contact: {
		label: "Contact",
		lead: "Email stays protected until intentionally revealed. PGP material is kept separate and minimal.",
	},
	projects: {
		label: "Projects",
		lead: "Selected work across Android security, network infrastructure, and local-first workspaces.",
	},
	stack: {
		label: "Stack",
		lead: "A short map of the languages, platforms, and services I use most.",
	},
} as const satisfies Record<string, SectionCopy>;

export type SectionId = keyof typeof sections;

/** Sections are numbered in the order the running head lists them. */
export const sectionNumber = (id: SectionId) => navigation.findIndex((item) => item.href === `#${id}`) + 1;

export const footer = {
	note: "Built with care for local signals, useful tools, and steady iteration.",
} as const;
