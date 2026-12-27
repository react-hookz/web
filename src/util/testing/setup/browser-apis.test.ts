import {afterEach} from 'vite-plus/test';
import {installMediaQueries, mediaQueries} from '../fakes/media-queries.js';
import {installNetwork, network} from '../fakes/network.js';

// constraint: hooks read some of these APIs once, at import, so the fakes are in place before any
// test file loads.
installMediaQueries();
installNetwork();

afterEach(() => {
	mediaQueries.reset();
	network.reset();
});
