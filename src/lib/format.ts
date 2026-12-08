const grouped = new Intl.NumberFormat("en");

/** IEEE month abbreviations: May, June and July are never shortened, and September takes four letters. */
const MONTHS = [
	"Jan.",
	"Feb.",
	"Mar.",
	"Apr.",
	"May",
	"June",
	"July",
	"Aug.",
	"Sept.",
	"Oct.",
	"Nov.",
	"Dec.",
];
const month = (date: Date) => MONTHS[date.getUTCMonth()] ?? "";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

/** Section numbering: 1 is "I". */
export const roman = (value: number) => ROMAN[value - 1] ?? String(value);

/** Subsection numbering: 1 is "A". */
export const letter = (value: number) => String.fromCharCode(64 + value);

/** Exact counts with a thousands separator: a table reports 1,077, not 1.1K. */
export const groupNumber = (value: number) => grouped.format(value);

/** "Oct. 2026" */
export function formatMonthYear(iso: string): string {
	const date = new Date(iso);
	return `${month(date)} ${date.getUTCFullYear()}`;
}

/** "Oct. 2, 2026": the date form of a reference list. */
export function formatDate(iso: string): string {
	const date = new Date(iso);
	return `${month(date)} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

export function groupFingerprint(fingerprint: string, size = 4): string[] {
	return fingerprint.replace(/\s+/g, "").match(new RegExp(`.{1,${size}}`, "g")) ?? [];
}

export function listNames(names: string[]): string {
	if (names.length <= 1) {
		return names[0] ?? "";
	}
	return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

export interface EmailParts {
	user: string;
	domain: string;
	tld: string;
}

export const assembleEmail = ({ user, domain, tld }: EmailParts) => `${user}@${domain}.${tld}`;
