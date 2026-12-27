import type {NetworkInformation} from '../../../useNetworkState/index.js';

type ConnectionState = Omit<NetworkInformation, keyof EventTarget>;

const initialConnectionState: ConnectionState = {
	downlink: 10,
	downlinkMax: 100,
	effectiveType: '4g',
	rtt: 50,
	saveData: false,
	type: 'wifi',
};

const connection = Object.assign(new EventTarget(), initialConnectionState);
let online = true;

/**
 * Controls `navigator.connection` and `navigator.onLine`.
 */
export const network = {
	setConnection(state: Partial<ConnectionState>): void {
		Object.assign(connection, state);
		connection.dispatchEvent(new Event('change'));
	},

	goOffline(): void {
		online = false;
		globalThis.dispatchEvent(new Event('offline'));
	},

	goOnline(): void {
		online = true;
		globalThis.dispatchEvent(new Event('online'));
	},

	reset(): void {
		online = true;
		Object.assign(connection, initialConnectionState);
	},
};

export function installNetwork(): void {
	Object.defineProperties(navigator, {
		connection: {configurable: true, value: connection},
		onLine: {configurable: true, get: () => online},
	});
}
