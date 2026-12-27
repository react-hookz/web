import {vi} from 'vite-plus/test';
import {CountableEventTarget} from './countable-event-target.js';

const matching = new Set<string>();
const lists: FakeMediaQueryList[] = [];

class FakeMediaQueryList extends CountableEventTarget {
	readonly media: string;

	constructor(query: string) {
		super();
		this.media = query;
	}

	get matches(): boolean {
		return matching.has(this.media);
	}
}

/**
 * Controls the result of `matchMedia`. A query is compared as text, and matches only after `set`.
 */
export const mediaQueries = {
	set(query: string, matches: boolean): void {
		if (matches) {
			matching.add(query);
		} else {
			matching.delete(query);
		}

		for (const list of lists) {
			if (list.media === query) {
				list.dispatchEvent(new Event('change'));
			}
		}
	},

	listenerCount(query: string): number {
		return lists.filter((list) => list.media === query).reduce((count, list) => count + list.listenerCount, 0);
	},

	reset(): void {
		matching.clear();
		lists.length = 0;
	},
};

export function installMediaQueries(): void {
	Object.defineProperty(globalThis, 'matchMedia', {
		configurable: true,
		value: vi.fn((query: string) => {
			const list = new FakeMediaQueryList(query);
			lists.push(list);

			return list;
		}),
	});
}
