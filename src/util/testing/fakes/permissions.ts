import {vi} from 'vite-plus/test';
import {CountableEventTarget} from './countable-event-target.js';

const states = new Map<string, PermissionState>();
const statuses: FakePermissionStatus[] = [];

class FakePermissionStatus extends CountableEventTarget implements PermissionStatus {
	readonly name: string;
	onchange: PermissionStatus['onchange'] = null;

	constructor(name: string) {
		super();
		this.name = name;
	}

	get state(): PermissionState {
		return states.get(this.name) ?? 'prompt';
	}
}

/**
 * Controls `navigator.permissions`. A permission is in the `prompt` state until `set`.
 */
export const permissions = {
	set(name: PermissionName, state: PermissionState): void {
		states.set(name, state);

		for (const status of statuses) {
			if (status.name === name) {
				status.dispatchEvent(new Event('change'));
			}
		}
	},

	listenerCount(name: PermissionName): number {
		return statuses.filter((status) => status.name === name).reduce((count, status) => count + status.listenerCount, 0);
	},

	reset(): void {
		states.clear();
		statuses.length = 0;
	},
};

export function installPermissions(): void {
	Object.defineProperty(navigator, 'permissions', {
		configurable: true,
		value: {
			// eslint-disable-next-line @typescript-eslint/require-await -- the browser method is async
			query: vi.fn(async ({name}: PermissionDescriptor) => {
				const status = new FakePermissionStatus(name);
				statuses.push(status);

				return status;
			}),
		},
	});
}
