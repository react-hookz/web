# Contributing

Thanks for helping with `@react-hookz/web`. Read at least the first part before you start, so your work does not end up
waiting for nothing.

## What we accept

Fixes and improvements of existing hooks are welcome, just open a pull request.

Every new hook starts with an issue. Open a
[feature request](https://github.com/react-hookz/web/issues/new?template=feature-request.yml), describe your use case,
and there we decide whether the library needs this hook. It should be useful in many applications and not easy to
compose from the existing ones. Hooks from `react-use` and other libraries go the same way.

Implementations are welcome too. But until we agree on the hook in its issue, the pull request stays untouched. So get
the agreement first, and write the code after.

Bugs go to a [bug report](https://github.com/react-hookz/web/issues/new?template=bug-report.yml), security ones
included. Questions go to [Discussions](https://github.com/react-hookz/web/discussions).

## When to expect an answer

We go through issues and pull requests in batches, so it can take a while. If yours has no answer yet, we just did not
get to it.

## AI-generated work

AI-assisted and AI-generated work is more than welcome, both issues and pull requests. We expect one thing from you: say
it openly in the issue or pull request.

What AI writes differs quite a lot from what a human writes, and we treat it differently. That is why it has to be clear
from the start which one we are looking at.

## Setup

Everything here runs on [Vite+](https://viteplus.dev/guide/). Install it first, it brings Node.js and yarn by itself.
Then fork the repository and run:

```shell
git clone https://github.com/<your-username>/web.git
cd web
vp install
vp exec playwright install --only-shell chromium
vp check && vp test && vp run build
```

Some tests run in a real browser, `playwright install` downloads it. On Linux add `--with-deps`, so it installs the
system libraries too. All of it should pass before you change anything. If this is your first pull request,
[First Contributions](https://github.com/firstcontributions/first-contributions) explains how to work with forks.

| Command         | What it does                                                       |
| --------------- | ------------------------------------------------------------------ |
| `vp check`      | checks format, lint and types, same as CI                          |
| `vp fmt`        | formats the files                                                  |
| `vp lint --fix` | fixes the lint errors it can fix                                   |
| `vp test`       | runs all tests, add `--coverage` to see the coverage               |
| `vp run build`  | builds `dist`, do not mix it up with `vp build` that builds an app |

## Code

- Hooks must not throw on the server. Guard browser APIs with `isBrowser` from `src/util/const.ts`.
- We target current browsers, so no vendor prefixes and no existence checks for standard methods.
- Every exported symbol needs an explicit type, and only the build will tell you that it is missing. Export the types of
  hook parameters and return values too, without `I` and `T` prefixes.
- Import other hooks by path, `import {useToggle} from '../useToggle/index.js'`, never from `'..'`.
- JSDoc of the hook is its documentation. Describe what the hook does and each of its arguments.
- If you change behavior, add a test that fails without your change. `index.dom.test.ts` runs in jsdom,
  `index.ssr.test.ts` runs in Node.js and `index.browser.test.ts` runs in Chromium.
- In tests, read hook output through the helpers from `src/util/testing/test-helpers.ts`.
- Browser APIs that jsdom does not have are faked for every DOM test, see `src/util/testing/fakes`. Control them from
  the test, like `network.goOffline()`, and do not write your own stub.
- Hooks that use these fakes, or depend on layout or viewport, have a browser test too, so we know how Chromium really
  works.
- Aim for full coverage, utility functions included. If some branch is unreachable, leave a comment why.

## Adding a hook

When the hook is agreed in its issue:

1. Implement it in `src/<useHook>/index.ts` as a named export.
2. Add both test files next to it. The SSR one needs at least `'should be defined'` and `'should render'`.
3. Re-export the hook and its types from `src/index.ts`, under the matching category comment. Hooks that need an
   optional peer dependency, like `useCookieValue`, stay out of it.
4. Add it to the hook list in `README.md`, with a short summary and a link to the source. If a hook is not in that list,
   for users it does not exist =)

## Committing

Merge to `master` publishes to npm automatically, and
[semantic-release](https://github.com/semantic-release/semantic-release) takes the version from commit messages. So
write commits and the pull request title as [conventional commits](https://www.conventionalcommits.org):

- `feat:` is a new hook or a new capability, released as minor
- `fix:` and `perf:` are released as patch
- `docs:`, `test:`, `refactor:`, `style:`, `ci:` and `chore:` release nothing

Put the hook name in the scope, like `feat(useMeasure): accept custom measurer`.

Breaking changes need `!` after the type and a `BREAKING CHANGE:` footer that tells how to migrate. Major version is
released because of the footer, `!` alone is not enough:

```
fix(useQueue)!: type remove as possibly empty

BREAKING CHANGE: `QueueMethods.remove` returns `T | undefined` instead of `T`.
```

CI runs the same checks, tests and build on every pull request. On your first one it waits until a maintainer approves
the run.
