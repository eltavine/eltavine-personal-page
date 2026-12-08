import { defineElement } from "../../lib/events.ts";
import { assembleEmail } from "../../lib/format.ts";

/** The address is assembled only on request, so it never sits in the markup as one string. */
class EmailReveal extends HTMLElement {
	connectedCallback() {
		const button = this.querySelector<HTMLButtonElement>("[data-email-reveal]");
		const { emailDomain: domain, emailTld: tld, emailUser: user } = this.dataset;
		if (!button || !domain || !tld || !user) {
			return;
		}
		button.hidden = false;
		button.addEventListener(
			"click",
			() => {
				const address = assembleEmail({ domain, tld, user });
				const link = document.createElement("a");
				link.href = `mailto:${address}`;
				link.textContent = address;
				button.replaceWith(link);
				link.focus();
			},
			{ once: true },
		);
	}
}

defineElement("email-reveal", EmailReveal);
