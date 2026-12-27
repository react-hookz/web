/**
 * An `EventTarget` that counts its listeners, so a test can notice a leaked subscription.
 */
export class CountableEventTarget extends EventTarget {
	readonly #listeners = new Set<EventListenerOrEventListenerObject>();

	get listenerCount(): number {
		return this.#listeners.size;
	}

	override addEventListener(...args: Parameters<EventTarget['addEventListener']>): void {
		super.addEventListener(...args);

		if (args[1]) {
			this.#listeners.add(args[1]);
		}
	}

	override removeEventListener(...args: Parameters<EventTarget['removeEventListener']>): void {
		super.removeEventListener(...args);

		if (args[1]) {
			this.#listeners.delete(args[1]);
		}
	}
}
