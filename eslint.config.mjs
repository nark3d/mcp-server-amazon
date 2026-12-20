import comments from '@eslint-community/eslint-plugin-eslint-comments/configs'
import vitest from '@vitest/eslint-plugin'
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript'
import { importX } from 'eslint-plugin-import-x'
import sonarjs from 'eslint-plugin-sonarjs'
import unicorn from 'eslint-plugin-unicorn'
import tseslint from 'typescript-eslint'

// The original source, written before these rules existed. Each slice of
// docs/plan/0001-prickles-treatment.md rewrites some of it and takes its
// files off this list. The list is empty by the last slice.
const legacyFiles = [
  'src/cart.ts',
  'src/config.ts',
  'src/index.ts',
  'src/orders.ts',
  'src/products.ts',
  'src/utils.ts',
  'src/amazon.*.test.ts',
]

export default tseslint.config(
  { ignores: ['build/', 'node_modules/', 'mocks/', 'login_and_save_cookies.cjs'] },
  ...tseslint.configs.strictTypeChecked,
  comments.recommended,
  {
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    plugins: { 'import-x': importX, sonarjs, unicorn },
    settings: {
      ...importX.flatConfigs.typescript.settings,
      'import-x/resolver-next': [createTypeScriptImportResolver()],
    },
    rules: {
      'max-lines-per-function': ['error', { max: 15, skipBlankLines: true, skipComments: true }],
      'max-lines': ['error', { max: 150, skipBlankLines: true, skipComments: true }],
      'max-params': ['error', 3],
      'max-depth': ['error', 3],
      complexity: ['error', 3],
      eqeqeq: ['error', 'always'],
      'sonarjs/cognitive-complexity': ['error', 15],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/explicit-function-return-type': 'error',
      'import-x/no-cycle': 'error',
      'unicorn/filename-case': ['error', { case: 'kebabCase' }],
      '@eslint-community/eslint-comments/require-description': 'error',
      '@eslint-community/eslint-comments/no-use': ['error', { allow: [] }],
    },
  },
  {
    files: ['**/*.spec.ts'],
    plugins: { vitest },
    rules: {
      ...vitest.configs.recommended.rules,
      'vitest/no-disabled-tests': 'error',
      'vitest/no-focused-tests': 'error',
      'vitest/no-conditional-tests': 'error',
      'vitest/require-top-level-describe': 'error',
      'max-lines-per-function': 'off',
    },
  },
  { files: ['*.mjs'], ...tseslint.configs.disableTypeChecked },
  { files: legacyFiles, ...tseslint.configs.disableTypeChecked },
  {
    files: legacyFiles,
    rules: {
      'max-lines-per-function': 'off',
      'max-lines': 'off',
      'max-depth': 'off',
      complexity: 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      'import-x/no-cycle': 'off',
      'sonarjs/cognitive-complexity': 'off',
      'unicorn/filename-case': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/explicit-function-return-type': 'off',
    },
  },
)
