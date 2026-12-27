import {afterEach} from 'vite-plus/test';
import {installNetwork, network} from '../fakes/network.js';

// constraint: hooks read some of these APIs once, at import, so the fakes are in place before any
// test file loads.
installNetwork();

afterEach(() => {
	network.reset();
});
