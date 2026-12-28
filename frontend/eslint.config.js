import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import { reactRefresh } from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
	{ ignores: ['dist', 'dist-demo', 'coverage', '.firebase'] },
	js.configs.recommended,
	tseslint.configs.recommended,
	reactHooks.configs.flat.recommended,
	reactRefresh.configs.vite(),
	{
		files: ['src/**/*.{ts,tsx}'],
		languageOptions: { globals: globals.browser },
	},
	{
		files: ['src/test/**', 'src/**/*.test.tsx'],
		rules: { 'react-refresh/only-export-components': 'off' },
	},
	{ linterOptions: { reportUnusedDisableDirectives: 'error' } },
	prettier,
);
