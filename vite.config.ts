import type {OxlintConfig} from 'vite-plus/lint';
import {defineConfig} from 'vite-plus';
import {playwright} from 'vite-plus/test/browser-playwright';
import javascript from '@ver0/oxlint-config/javascript.js';
import typescript from '@ver0/oxlint-config/typescript.js';
import react from '@ver0/oxlint-config/react.js';
import browser from '@ver0/oxlint-config/browser.js';
import vitest from '@ver0/oxlint-config/vitest.js';

// Composed via extends after the presets so these overrides apply last.
const repoOverrides: OxlintConfig = {
	rules: {
		// Hook parameters are inherently mutable platform types
		// (DOM elements, React refs, dependency lists).
		'typescript/prefer-readonly-parameter-types': 'off',
		// Single-use type parameters in exported hooks are public API --
		// removing one changes the generic arity and breaks explicit callers.
		'typescript/no-unnecessary-type-parameters': 'off',
		// React Compiler rules: the hooks read refs during render, take hooks
		// and dependency lists as parameters, and sync state in effects by
		// design, so these rules flag the library's public contract.
		'react/refs': 'off',
		'react/hooks': 'off',
		'react/use-memo': 'off',
		'react/memo-dependencies': 'off',
		'react/exhaustive-effect-dependencies': 'off',
		'react/set-state-in-effect': 'off',
	},
	overrides: [
		{
			files: ['**/*.test.ts'],
			plugins: ['vitest'],
			rules: {
				// Tests are uniformly async for renderHook symmetry.
				'typescript/require-await': 'off',
				'typescript/strict-void-return': 'off',
				'typescript/unbound-method': 'off',
				'vitest/no-conditional-in-test': 'off',
				'vitest/require-mock-type-parameters': 'off',
				'vitest/expect-expect': [
					'error',
					{
						assertFunctionNames: ['expect', 'expectResultValue'],
					},
				],
			},
		},
	],
};

export default defineConfig({
	test: {
		restoreMocks: true,
		unstubGlobals: true,
		dir: './src',
		setupFiles: ['./src/util/testing/setup/react-hooks.test.ts'],
		passWithNoTests: true,
		// Node >= 25 ships Web Storage globals; without --localstorage-file
		// they are non-functional stubs that shadow jsdom's storage in workers.
		execArgv: ['--no-experimental-webstorage'],
		projects: [
			{
				test: {
					name: 'DOM',
					include: ['**/*.dom.test.ts'],
					environment: 'jsdom',
					setupFiles: ['./src/util/testing/setup/browser-apis.test.ts'],
				},
			},
			{
				test: {
					name: 'SSR',
					include: ['**/*.ssr.test.ts'],
					environment: 'node',
				},
			},
			{
				test: {
					name: 'Browser',
					include: ['**/*.browser.test.ts'],
					browser: {
						enabled: true,
						headless: true,
						screenshotFailures: false,
						provider: playwright(),
						instances: [{browser: 'chromium'}],
					},
				},
			},
		],
	},
	lint: {
		options: {typeAware: true, typeCheck: true},
		extends: [javascript, typescript, react, browser, vitest, repoOverrides],
		ignorePatterns: ['.claude', '.idea', 'dist', 'coverage', 'CHANGELOG.md'],
	},
	fmt: {
		useTabs: true,
		tabWidth: 2,
		printWidth: 120,
		endOfLine: 'lf',
		trailingComma: 'all',
		semi: true,
		singleQuote: true,
		bracketSameLine: true,
		bracketSpacing: false,
		jsxBracketSameLine: false,
		jsxSingleQuote: true,
		arrowParens: 'always',
		proseWrap: 'always',
		ignorePatterns: ['.claude', '.idea', 'dist', 'coverage', 'CHANGELOG.md'],
	},
});
