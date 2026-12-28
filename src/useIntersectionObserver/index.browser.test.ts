import {renderHook} from '@ver0/react-hooks-testing';
import {describe, expect, it, vi} from 'vite-plus/test';
import {useIntersectionObserver} from '../index.js';
import {expectResultValue} from '../util/testing/test-helpers.js';

function appendBelow(parent: HTMLElement): HTMLElement {
	const spacer = document.createElement('div');
	spacer.style.height = '5000px';
	const target = document.createElement('div');
	target.style.height = '50px';
	parent.append(spacer, target);

	return target;
}

describe('useIntersectionObserver', () => {
	it('should track the target in the viewport', async () => {
		const target = appendBelow(document.body);

		const {result} = await renderHook(() => useIntersectionObserver(target));
		await vi.waitFor(() => {
			expect(expectResultValue(result)).toMatchObject({target, isIntersecting: false});
		});

		target.scrollIntoView();
		await vi.waitFor(() => {
			expect(expectResultValue(result)).toMatchObject({target, isIntersecting: true});
		});
	});

	it('should track the target in the root by its thresholds', async () => {
		const root = document.createElement('div');
		root.style.cssText = 'width: 100px; height: 100px; overflow: auto';
		document.body.append(root);
		const target = appendBelow(root);

		const {result} = await renderHook(() => useIntersectionObserver(target, {root, threshold: [0, 0.5, 1]}));
		await vi.waitFor(() => {
			expect(expectResultValue(result)).toMatchObject({isIntersecting: false, intersectionRatio: 0});
		});

		root.scrollTop = 4925;
		await vi.waitFor(() => {
			expect(expectResultValue(result)).toMatchObject({isIntersecting: true, intersectionRatio: 0.5});
		});

		root.scrollTop = 4950;
		await vi.waitFor(() => {
			expect(expectResultValue(result)).toMatchObject({isIntersecting: true, intersectionRatio: 1});
		});
	});
});
