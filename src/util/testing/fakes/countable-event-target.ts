type Registration = Parameters<EventTarget['addEventListener']>;

function isCapture(options: Registration[2]): boolean {
	return typeof options === 'object' ? Boolean(options.capture) : Boolean(options);
}

function isSame([type, listener, options]: Registration, other: Registration): boolean {
	return type === other[0] && listener === other[1] && isCapture(options) === isCapture(other[2]);
}

/**
 * An `EventTarget` that counts its listeners, so a test can notice a leaked subscription. A listener
 * that `once` or `signal` removes stays counted.
 */
export class CountableEventTarget extends EventTarget {
	#registrations: Registration[] = [];

	get listenerCount(): number {
		return this.#registrations.length;
	}

	override addEventListener(...args: Registration): void {
		super.addEventListener(...args);

		if (args[1] && !this.#registrations.some((registration) => isSame(registration, args))) {
			this.#registrations.push(args);
		}
	}

	override removeEventListener(...args: Parameters<EventTarget['removeEventListener']>): void {
		super.removeEventListener(...args);

		this.#registrations = this.#registrations.filter((registration) => !isSame(registration, args));
	}
}
