// Custom ESM loader for running LEMAIRE unit tests under plain Node.
//
// package.json is "commonjs" (cannot be modified), so .ts files load as
// CommonJS and reject `import`/`export`. --experimental-strip-types alone
// does not convert CommonJS .ts to ESM. This loader therefore:
//
//  1. Resolves extensionless relative specifiers (e.g. "../src/data/stock")
//     to their ".ts" file.
//  2. Transpiles .ts to ESM JavaScript with esbuild (a dev dependency) so
//     type annotations and type-only imports are stripped and the module
//     loads as ES modules.
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const esbuild = require("esbuild");

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("./") || specifier.startsWith("../")) {
    const last = specifier.split("/").pop() ?? "";
    if (!last.includes(".") && !specifier.includes("?")) {
      return {
        shortCircuit: true,
        url: new URL(specifier + ".ts", context.parentURL).href,
      };
    }
  }
  return nextResolve(specifier, context);
}

export async function load(url, context, nextLoad) {
  if (url.endsWith(".ts")) {
    const source = await readFile(fileURLToPath(url), "utf8");
    const result = await esbuild.transform(source, {
      loader: "ts",
      format: "esm",
      target: "es2022",
      logLevel: "error",
    });
    return { format: "module", source: result.code, shortCircuit: true };
  }
  return nextLoad(url, context);
}
