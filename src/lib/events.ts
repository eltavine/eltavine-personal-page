/** After `load`, when the main thread is idle: for optional work that must not compete with first paint. */
export function afterLoad(callback: () => void, timeout = 1000) {
	const run = () => {
		if (typeof window.requestIdleCallback === "function") {
			window.requestIdleCallback(callback, { timeout });
		} else {
			window.setTimeout(callback, Math.min(timeout, 200));
		}
	};
	if (document.readyState === "complete") {
		run();
	} else {
		window.addEventListener("load", run, { once: true });
	}
}

export function defineElement(name: string, constructor: CustomElementConstructor) {
	if (!customElements.get(name)) {
		customElements.define(name, constructor);
	}
}
