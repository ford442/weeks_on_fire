import { buildRouteTable } from './content-index/route-table';

/** Prints every crawlable router path as JSON. The a11y e2e sweep reads it (see e2e/a11y.spec.ts). */
console.log(JSON.stringify(buildRouteTable(process.cwd()).map((route) => route.path)));
