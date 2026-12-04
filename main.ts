// Entry program for the make.fun bounty boost-x-daily-20261204-0800
// ("Boost make.fun's newest posts on X"), Node 22, standard library only.
//
// The entry is the list of X post addresses in POSTS.json, which the house
// reads from this repository. This program validates that list's shape and
// then places an exact copy of the file into the output directory, so the
// grader's two runs produce identical bytes. It prints nothing on success
// and never deletes or recreates the output directory.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const MAX_POSTS = 4;

function reject(reason: string): never {
  throw new Error(`POSTS.json rejected: ${reason}`);
}

function validatePostsFile(text: string): void {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    reject("the file is not valid JSON");
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    reject("the top level must be a JSON object");
  }
  const posts = (parsed as Record<string, unknown>)["posts"];
  if (!Array.isArray(posts)) {
    reject('the object must carry a "posts" array');
  }
  if (posts.length > MAX_POSTS) {
    reject(`"posts" holds ${posts.length} items; at most ${MAX_POSTS} are allowed`);
  }
  posts.forEach((item, index) => {
    if (typeof item !== "string" || item.trim().length === 0) {
      reject(`posts[${index}] must be a non-empty string URL`);
    }
  });
}

function main(): void {
  const sourcePath = join(botDir, "POSTS.json");
  const rawBytes = readFileSync(sourcePath);
  validatePostsFile(rawBytes.toString("utf8"));

  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, "POSTS.json"), rawBytes);
}

try {
  main();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`error: ${message}\n`);
  process.exitCode = 1;
}
