import { afterLoad, defineElement } from "../../lib/events.ts";
import { groupNumber } from "../../lib/format.ts";

const TTL = 6 * 60 * 60 * 1000;

interface Cached {
	stars: number;
	forks: number;
	at: number;
}

/**
 * Build-time numbers are the truth on the page; this only nudges them forward when the
 * public API answers, and stays silent when it does not (rate limits, offline, blocked).
 */
class RepoStats extends HTMLElement {
	connectedCallback() {
		const rows = [...this.querySelectorAll<HTMLElement>("[data-repo]")];
		if (rows.length > 0) {
			afterLoad(() => void this.#refresh(rows), 4000);
		}
	}

	async #refresh(rows: HTMLElement[]) {
		const updated = await Promise.all(rows.map((row) => this.#refreshRow(row)));
		const asOf = this.querySelector("[data-asof]");
		if (asOf && updated.every(Boolean)) {
			asOf.textContent = "today";
		}
	}

	#read(key: string): Cached | null {
		try {
			const cached = JSON.parse(window.localStorage.getItem(key) ?? "null") as Cached | null;
			return cached && Date.now() - cached.at < TTL ? cached : null;
		} catch {
			return null;
		}
	}

	#apply(row: HTMLElement, { stars, forks }: Cached) {
		const starsEl = row.querySelector("[data-stars]");
		const forksEl = row.querySelector("[data-forks]");
		if (starsEl) starsEl.textContent = groupNumber(stars);
		if (forksEl) forksEl.textContent = groupNumber(forks);
	}

	async #refreshRow(row: HTMLElement): Promise<boolean> {
		const repo = row.dataset.repo;
		if (!repo) {
			return false;
		}
		const key = `repo-stats:${repo}`;
		const cached = this.#read(key);
		if (cached) {
			this.#apply(row, cached);
			return true;
		}
		if (navigator.onLine === false) {
			return false;
		}
		try {
			const response = await fetch(`https://api.github.com/repos/${repo}`, {
				headers: { Accept: "application/vnd.github+json" },
				signal: AbortSignal.timeout(6000),
			});
			if (!response.ok) {
				return false;
			}
			const data = (await response.json()) as { stargazers_count?: number; forks_count?: number };
			if (typeof data.stargazers_count !== "number" || typeof data.forks_count !== "number") {
				return false;
			}
			const fresh = { at: Date.now(), forks: data.forks_count, stars: data.stargazers_count };
			this.#apply(row, fresh);
			window.localStorage.setItem(key, JSON.stringify(fresh));
			return true;
		} catch {
			return false;
		}
	}
}

defineElement("repo-stats", RepoStats);
