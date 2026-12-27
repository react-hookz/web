import {describe, expect, it} from 'vite-plus/test';
import {CountableEventTarget} from './countable-event-target.js';

describe('CountableEventTarget', () => {
	it('should count a repeated registration once', () => {
		const target = new CountableEventTarget();
		const listener = () => {};

		target.addEventListener('change', listener);
		target.addEventListener('change', listener, {passive: true});
		expect(target.listenerCount).toBe(1);

		target.addEventListener('change', listener, true);
		expect(target.listenerCount).toBe(2);
	});

	it('should count a listener until a removal with the same type and phase', () => {
		const target = new CountableEventTarget();
		const listener = () => {};

		target.addEventListener('change', listener);
		target.removeEventListener('input', listener);
		target.removeEventListener('change', listener, {capture: true});
		expect(target.listenerCount).toBe(1);

		target.removeEventListener('change', listener);
		expect(target.listenerCount).toBe(0);
	});
});
