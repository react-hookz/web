const observers: FakeIntersectionObserver[] = [];

class FakeIntersectionObserver implements IntersectionObserver {
	readonly callback: IntersectionObserverCallback;
	readonly targets = new Set<Element>();
	readonly root: Element | Document | null;
	readonly rootMargin: string;
	readonly scrollMargin: string;
	readonly thresholds: readonly number[];

	constructor(callback: IntersectionObserverCallback, options: IntersectionObserverInit = {}) {
		this.callback = callback;
		this.root = options.root ?? null;
		this.rootMargin = options.rootMargin ?? '0px';
		this.scrollMargin = options.scrollMargin ?? '0px';
		this.thresholds = [options.threshold ?? 0].flat();
		observers.push(this);
	}

	observe(target: Element): void {
		this.targets.add(target);
	}

	unobserve(target: Element): void {
		this.targets.delete(target);
	}

	disconnect(): void {
		this.targets.clear();
	}

	takeRecords(): IntersectionObserverEntry[] {
		return [];
	}
}

export function createIntersectionEntry(target: Element, intersectionRatio: number): IntersectionObserverEntry {
	return {
		target,
		intersectionRatio,
		isIntersecting: intersectionRatio > 0,
		boundingClientRect: new DOMRect(),
		intersectionRect: new DOMRect(),
		rootBounds: null,
		time: 0,
	};
}

/**
 * Controls every `IntersectionObserver` of the test file.
 */
export const intersectionObservers = {
	/**
	 * Calls each observer with the entries of its targets, whatever thresholds it has.
	 */
	notify(...entries: IntersectionObserverEntry[]): void {
		for (const observer of observers) {
			const observed = entries.filter((entry) => observer.targets.has(entry.target));

			if (observed.length > 0) {
				observer.callback(observed, observer);
			}
		}
	},

	observing(target: Element): FakeIntersectionObserver[] {
		return observers.filter((observer) => observer.targets.has(target));
	},
};

export function installIntersectionObserver(): void {
	Object.defineProperty(globalThis, 'IntersectionObserver', {configurable: true, value: FakeIntersectionObserver});
}
