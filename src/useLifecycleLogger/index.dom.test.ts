import {renderHook} from '@ver0/react-hooks-testing';
import {describe, expect, it, vi} from 'vite-plus/test';
import {useLifecycleLogger} from '../index.js';

describe('useLifecycleLogger', () => {
	it('should log whole component lifecycle', async () => {
		const logSpy = vi.spyOn(console, 'log').mockReturnValue();
		const {unmount, rerender} = await renderHook(
			({deps}) => {
				useLifecycleLogger('TestComponent', deps);
			},
			{initialProps: {deps: [1, 2, 3]}},
		);

		expect(logSpy).toHaveBeenCalledTimes(1);
		expect(logSpy).toHaveBeenCalledWith('TestComponent mounted', [1, 2, 3]);

		await rerender({deps: [3, 2, 1]});

		expect(logSpy).toHaveBeenCalledTimes(2);
		expect(logSpy).toHaveBeenCalledWith('TestComponent updated', [3, 2, 1]);

		await rerender({deps: [1, 5, 6]});

		expect(logSpy).toHaveBeenCalledTimes(3);
		expect(logSpy).toHaveBeenCalledWith('TestComponent updated', [1, 5, 6]);

		await unmount();

		expect(logSpy).toHaveBeenCalledTimes(4);
		expect(logSpy).toHaveBeenCalledWith('TestComponent unmounted');
	});
});
