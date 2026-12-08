import { themeColors } from "../../config/site.ts";
import { defineElement } from "../../lib/events.ts";

type Theme = keyof typeof themeColors;

class ThemeToggle extends HTMLElement {
	connectedCallback() {
		const button = this.querySelector("button");
		if (!button) {
			return;
		}
		const root = document.documentElement;
		const current = (): Theme => (root.dataset.theme === "dark" ? "dark" : "light");
		const render = () => {
			const next: Theme = current() === "dark" ? "light" : "dark";
			button.textContent = next === "dark" ? "Dark" : "Light";
			button.setAttribute("aria-label", `Switch to ${next} theme`);
			for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
				meta.content = themeColors[current()];
			}
		};
		button.addEventListener("click", () => {
			const theme: Theme = current() === "dark" ? "light" : "dark";
			root.dataset.theme = theme;
			root.style.colorScheme = theme;
			try {
				window.localStorage.setItem("eltavine-theme", theme);
			} catch {}
			render();
		});
		render();
		button.hidden = false;
	}
}

defineElement("theme-toggle", ThemeToggle);
