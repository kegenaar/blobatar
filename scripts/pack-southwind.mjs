/**
 * Stages core as `@southwind-ai/blobatar` in `.southwind/`, ready for `npm publish`.
 *
 * The package keeps the name `blobatar` in this repo so the workspace, the adapters and merges from upstream keep
 * working. Only the published copy is renamed: the unscoped name on npm belongs to the upstream maintainer.
 * A consumer installs it under the original name with an alias, `"blobatar": "npm:@southwind-ai/blobatar@<version>"`,
 * so imports and the `blobatar: 2.x` peer range of `@blobatar/react` stay as they are.
 *
 * Run `bun run build` first: this copies `dist` as it is on disk.
 */

import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const NAME = "@southwind-ai/blobatar";
const REPO = "https://github.com/kegenaar/blobatar";
const UPSTREAM = "https://github.com/Alain00/blobatar";

const source = "packages/blobatar";
const out = ".southwind";

if (!existsSync(join(source, "dist", "seasonal.js"))) {
  console.error("No build in packages/blobatar/dist. Run `bun run build` first.");
  process.exit(1);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
for (const entry of ["dist", "src", "CHANGELOG.md"]) cpSync(join(source, entry), join(out, entry), { recursive: true });

const manifest = JSON.parse(readFileSync(join(source, "package.json"), "utf8"));
manifest.name = NAME;
manifest.description = `${manifest.description} Fork of blobatar maintained by SouthWind.`;
manifest.repository = { type: "git", url: `git+${REPO}.git`, directory: source };
manifest.homepage = `${REPO}#readme`;
manifest.bugs = `${REPO}/issues`;
manifest.contributors = ["SouthWind"];
// No lifecycle scripts in the staged copy: `prepack` would look for a build script that is not there.
delete manifest.scripts;
delete manifest.devDependencies;
writeFileSync(join(out, "package.json"), `${JSON.stringify(manifest, null, 2)}\n`);

const notice = [
  `> **This is a fork.** \`${NAME}\` is [blobatar](${UPSTREAM}) by Alain with changes maintained by SouthWind`,
  `> at [kegenaar/blobatar](${REPO}), published while they wait to land upstream.`,
  `> Install it under the original name: \`"blobatar": "npm:${NAME}@${manifest.version}"\`.`,
  "",
  "",
].join("\n");
writeFileSync(join(out, "README.md"), notice + readFileSync(join(source, "README.md"), "utf8"));

// MIT asks that the original notice stays. The fork's line is added under it, never in its place.
const license = readFileSync(join(source, "LICENSE"), "utf8");
const original = license.match(/^Copyright \(c\) .*$/m);
if (!original) {
  console.error("packages/blobatar/LICENSE has no copyright line to keep.");
  process.exit(1);
}
writeFileSync(
  join(out, "LICENSE"),
  license.replace(original[0], `${original[0]}\nCopyright (c) 2026 SouthWind (changes in this fork)`),
);

console.log(`${NAME}@${manifest.version} staged in ${out}/. Publish with: npm publish ./${out} --access public`);
