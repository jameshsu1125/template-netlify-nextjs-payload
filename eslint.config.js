import next from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import noConsole from './eslint-rules/no-console.js';
import noTimers from './eslint-rules/no-timers.js';

const config = [
  {
    ignores: [
      '.next/',
      '.netlify/',
      '.claude/',
      'next-env.d.ts',
      // Payload 產生的檔案
      'src/app/(payload)/',
      'src/payload-types.ts',
      'src/migrations/',
    ],
  },
  ...next,
  ...nextTypescript,
  { rules: { 'import/no-anonymous-default-export': 'off' } },
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { local: { rules: { 'no-console': noConsole, 'no-timers': noTimers } } },
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      'react-hooks/exhaustive-deps': 'off',
      'local/no-console': ['error', { allow: ['warn', 'error'] }],
      'local/no-timers': ['error', { names: ['setTimeout'] }],
    },
  },
];

export default config;
