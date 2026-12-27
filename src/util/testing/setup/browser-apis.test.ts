import {afterEach} from 'vite-plus/test';
import {installIntersectionObserver} from '../fakes/intersection-observer.js';
import {installMediaQueries, mediaQueries} from '../fakes/media-queries.js';
import {installNetwork, network} from '../fakes/network.js';
import {installPermissions, permissions} from '../fakes/permissions.js';
import {installResizeObserver} from '../fakes/resize-observer.js';
import {installVibration} from '../fakes/vibration.js';

// constraint: hooks read some of these APIs once, at import, so the fakes are in place before any
// test file loads.
installIntersectionObserver();
installMediaQueries();
installNetwork();
installPermissions();
installResizeObserver();
installVibration();

afterEach(() => {
	mediaQueries.reset();
	network.reset();
	permissions.reset();
});
