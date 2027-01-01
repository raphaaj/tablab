# Changelog

All notable changes to this project will be documented in this file.

## [2.0.0] - (2027-01-01)

Tablab is now an ES module package for Node 24 and later. The public API and the tablature output are the same as in 1.0.0, so only how you load the package may need to change.

### Breaking changes

- Node 24 or later is required.
- The bundles are compiled to ES2022 instead of ES2015. To support older environments, transpile Tablab in your own build.
- The CommonJS, UMD and IIFE bundles were removed, and with them the `Tablab` global. The package now contains only an ES module, `lib/index.es.mjs`, and its minified version, `lib/index.es.min.mjs`.

### Fixed

- Type resolution: the package now lists its types first, and they describe the ES module that is actually loaded. In 1.0.0, `require` loaded a CommonJS bundle whose types were marked as an ES module.

### Migrating from 1.0.0

Version 1.0.0 remains available on npm and CDNs. If you need an older Node version or one of the removed formats, stay on it with `npm install tablab@1.0.0`.

**If you use `import`**, your code does not need to change:

```js
import { Tab, Note } from 'tablab';
```

**If you use `require`**, it still works on the supported Node versions, which can load ES modules with it:

```js
const { Tab, Note } = require('tablab');
```

Tools that cannot load ES modules with `require` need to be updated or stay on 1.0.0.

**If you use TypeScript in a CommonJS project** with `module` set to `node16` or `node18`, change it to `nodenext` (TypeScript 5.8 or later) or `node20` (TypeScript 5.9 or later). With the old values, TypeScript reports an error when a CommonJS file loads an ES module. Other `module` settings, such as `commonjs`, do not need to change.

**If you use a script tag**, replace the UMD or IIFE bundle and the `Tablab` global with a module script:

```html
<!-- Before -->
<script src="https://cdn.jsdelivr.net/npm/tablab@1.0.0/lib/index.global.min.js"></script>
<script>
  const tab = new Tablab.Tab();
</script>

<!-- After -->
<script type="module">
  import { Tab } from 'https://cdn.jsdelivr.net/npm/tablab@2/lib/index.es.min.mjs';

  const tab = new Tab();
</script>
```

To keep using the `Tablab` global, make sure that the URL includes the version, as in the first example. A URL without a version loads the latest release, which no longer has that file.

## [1.0.0] - (2024-11-03)

First release.
