/** Direction of dependencies, decided in docs/adr/0004-architecture.md. */
module.exports = {
  forbidden: [
    {
      name: 'no-cycle',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'packages-ignore-apps',
      comment: 'Apps use packages, never the other way round.',
      severity: 'error',
      from: { path: '^packages/' },
      to: { path: '^apps/' },
    },
    {
      name: 'game-core-is-pure',
      comment: 'The rules of the game depend on nothing: no framework, no browser, no file, no other package.',
      severity: 'error',
      from: { path: '^packages/game-core/src/', pathNot: '\\.test\\.ts$' },
      to: { pathNot: '^packages/game-core/src/' },
    },
    {
      name: 'geo-data-knows-only-game-core',
      severity: 'error',
      from: { path: '^packages/geo-data/' },
      to: { path: '^packages/', pathNot: '^packages/(geo-data|game-core)/' },
    },
    {
      name: 'site-uses-geo-data-types-only',
      comment: 'The site reads the exported JSON. It must not embed the loading and validation code.',
      severity: 'error',
      from: { path: '^apps/web/src/' },
      to: { path: '^packages/geo-data/', pathNot: '^packages/geo-data/src/contract\\.ts$' },
    },
    {
      name: 'shared-ignores-pages',
      comment: 'What pages share must not depend on one of them.',
      severity: 'error',
      from: { path: '^apps/web/src/app/shared/' },
      to: { path: '^apps/web/src/app/core/' },
    },
    {
      name: 'pages-ignore-each-other',
      severity: 'error',
      from: { path: '^apps/web/src/app/core/([^/]+)/' },
      to: { path: '^apps/web/src/app/core/[^/]+/', pathNot: '^apps/web/src/app/core/$1/' },
    },
    {
      name: 'no-test-in-code',
      severity: 'error',
      from: { pathNot: '\\.(spec|test)\\.ts$' },
      to: { path: '\\.(spec|test)\\.ts$' },
    },
    {
      name: 'no-unresolved',
      severity: 'error',
      from: {},
      to: { couldNotResolve: true },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '/(dist|assets|coverage)/' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: require('node:path').join(__dirname, 'apps/web/tsconfig.app.json') },
    enhancedResolveOptions: {
      mainFields: ['module', 'main', 'types'],
      extensions: ['.ts', '.js', '.mjs', '.cjs', '.d.ts'],
      // Packages such as zone.js only declare their entry points, like zone.js/testing, in "exports".
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
    },
  },
};
