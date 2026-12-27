type Size = {width: number; height: number};
type Observation = {box: ResizeObserverBoxOptions; reportedSize?: string};

const observers: FakeResizeObserver[] = [];

class FakeResizeObserver implements ResizeObserver {
	readonly callback: ResizeObserverCallback;
	readonly observations = new Map<Element, Observation>();

	constructor(callback: ResizeObserverCallback) {
		this.callback = callback;
		observers.push(this);
	}

	observe(target: Element, {box = 'content-box'}: ResizeObserverOptions = {}): void {
		this.observations.set(target, {box});
	}

	unobserve(target: Element): void {
		this.observations.delete(target);
	}

	disconnect(): void {
		this.observations.clear();
	}
}

function toObserverSize({width, height}: Size): ResizeObserverSize[] {
	return [{inlineSize: width, blockSize: height}];
}

function getObservedSize(entry: ResizeObserverEntry, box: ResizeObserverBoxOptions): string {
	const sizes = {
		'border-box': entry.borderBoxSize,
		'content-box': entry.contentBoxSize,
		'device-pixel-content-box': entry.devicePixelContentBoxSize,
	};

	return JSON.stringify(sizes[box]);
}

export function createResizeEntry(
	target: Element,
	contentBox: Size,
	borderBox: Size = contentBox,
	devicePixelContentBox: Size = contentBox,
): ResizeObserverEntry {
	return {
		target,
		contentRect: new DOMRect(0, 0, contentBox.width, contentBox.height),
		borderBoxSize: toObserverSize(borderBox),
		contentBoxSize: toObserverSize(contentBox),
		devicePixelContentBoxSize: toObserverSize(devicePixelContentBox),
	};
}

/**
 * Controls every `ResizeObserver` of the test file.
 */
export const resizeObservers = {
	/**
	 * Calls each observer with the entries of its targets. As in a browser, an observer gets an entry
	 * only when the box that it observes has a new size.
	 */
	notify(...entries: ResizeObserverEntry[]): void {
		for (const observer of observers) {
			const changed = entries.filter((entry) => {
				const observation = observer.observations.get(entry.target);
				if (!observation) {
					return false;
				}

				const size = getObservedSize(entry, observation.box);
				const isChanged = observation.reportedSize !== size;
				observation.reportedSize = size;

				return isChanged;
			});

			if (changed.length > 0) {
				observer.callback(changed, observer);
			}
		}
	},

	observing(target: Element): FakeResizeObserver[] {
		return observers.filter((observer) => observer.observations.has(target));
	},
};

export function installResizeObserver(): void {
	Object.defineProperty(globalThis, 'ResizeObserver', {configurable: true, value: FakeResizeObserver});
}
