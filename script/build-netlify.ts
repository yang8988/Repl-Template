import * as esbuild from "esbuild";
import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

console.log("Building for Netlify...");

console.log("Building frontend with Vite...");
execSync("npx vite build --outDir dist/public", { stdio: "inherit" });

console.log("Building Netlify functions...");
await esbuild.build({
  entryPoints: ["netlify/functions/api.ts"],
  bundle: true,
  platform: "node",
  target: "node20",
  format: "esm",
  outdir: "netlify/functions",
  outExtension: { ".js": ".mjs" },
  external: [],
  banner: {
    js: `import { createRequire } from 'module'; const require = createRequire(import.meta.url);`,
  },
});

console.log("Netlify build complete!");
