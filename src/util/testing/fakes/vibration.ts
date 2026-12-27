import {vi} from 'vite-plus/test';

export function installVibration(): void {
	Object.defineProperty(navigator, 'vibrate', {configurable: true, value: vi.fn(() => true)});
}
