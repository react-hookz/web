import {afterEach} from 'vite-plus/test';
import {installIntersectionObserver} from '../fakes/intersection-observer.js';
import {installMediaQueries, mediaQueries} from '../fakes/media-queries.js';
import {installNetwork, network} from '../fakes/network.js';
import {installResizeObserver} from '../fakes/resize-observer.js';

// constraint: hooks read some of these APIs once, at import, so the fakes are in place before any
// test file loads.
installIntersectionObserver();
installMediaQueries();
installNetwork();
installResizeObserver();

afterEach(() => {
	mediaQueries.reset();
	network.reset();
});
