import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

// Without `test.globals: true` in vite.config.ts, Testing Library can't see a
// global `afterEach` to auto-register its cleanup — do it explicitly instead,
// or every test in a file keeps the previous test's render mounted.
afterEach(() => {
  cleanup();
});
