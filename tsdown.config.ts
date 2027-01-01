import { defineConfig, type UserConfig } from 'tsdown';

const shared: UserConfig = {
  entry: 'src/index.ts',
  outDir: 'lib',
  format: 'esm',
  platform: 'neutral',
  target: 'es2022',
  tsconfig: 'tsconfig.build.json',
};

export default defineConfig([
  {
    ...shared,
    dts: true,
    outExtensions: () => ({ js: '.es.mjs', dts: '.d.ts' }),
  },
  {
    ...shared,
    dts: false,
    minify: true,
    outExtensions: () => ({ js: '.es.min.mjs' }),
  },
]);
