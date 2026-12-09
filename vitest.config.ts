import { configDefaults, defineConfig } from 'vitest/config';

// Parallel-session worktrees live under .claude/worktrees; their copies of the tests must not run from main.
export default defineConfig({
  test: { exclude: [...configDefaults.exclude, '.claude/**'] },
});
