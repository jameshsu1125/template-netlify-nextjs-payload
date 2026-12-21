import next from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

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
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      'react-hooks/exhaustive-deps': 'off',
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-restricted-syntax': [
        'error',
        {
          selector:
            ":matches(CallExpression[callee.name='setTimeout'], CallExpression[callee.object.name=/^(window|globalThis|self)$/][callee.property.name='setTimeout'])",
          message: '禁止使用 setTimeout',
        },
        {
          // no-console 只認得直接寫 console，不含 window.console
          selector:
            "MemberExpression[object.object.name=/^(window|globalThis|self)$/]:matches([object.property.name='console'], [object.property.value='console']):not([property.name=/^(warn|error)$/])",
          message: '禁止使用 console',
        },
      ],
    },
  },
];

export default config;
