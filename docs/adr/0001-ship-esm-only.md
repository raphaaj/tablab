# Ship an ESM-only package

Tablab 1.0.0 shipped CommonJS, ESM, UMD, and IIFE bundles, each with a minified variant, and one declaration file marked as ESM. CommonJS consumers therefore got incorrect types. From 2.0.0 the package contains only ES modules: one bundle, one minified bundle for browsers, and the declarations they share. Every supported Node version (24 and later) can load ES modules with `require`, so a second format would add packaging work without serving a supported runtime.

## Considered Options

- **Publish both CommonJS and ESM.** This needs a second declaration file, and an application that loads both formats gets two copies of each class, which breaks `instanceof`.
- **Keep UMD and IIFE for browsers.** Browsers load the minified ES module with `<script type="module">`, so these formats only serve pages that depend on the `Tablab` global.

## Consequences

- `require('tablab')` still works, but it returns an ES module namespace object. The `exports` map uses the `default` condition because an `import` condition would make `require` fail.
- CommonJS TypeScript projects that set `module` to `node16` or `node18` get a compile error, and must change it to `node20` or `nodenext`.
- Tools that cannot load ES modules, and pages that use the `Tablab` global, must migrate or stay on 1.0.0.
- The bundles keep their 1.0.0 file names, so CDN URLs that point to the ESM files keep working after an upgrade.
- `attw` runs with its `esm-only` profile, which ignores the CommonJS resolution warnings that this decision causes.
