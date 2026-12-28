import {renderHook} from '@ver0/react-hooks-testing';
import {describe, expect, it, vi} from 'vite-plus/test';
import {useVibrate} from '../index.js';

describe('useVibrate', () => {
	it('should start and stop the vibration', async () => {
		const spy = vi.spyOn(navigator, 'vibrate');

		const {unmount} = await renderHook(() => {
			useVibrate(true, [100, 200]);
		});
		expect(spy).toHaveBeenLastCalledWith([100, 200]);

		await unmount();
		expect(spy).toHaveBeenLastCalledWith(0);
		expect(spy).toHaveReturnedTimes(2);
	});
});
