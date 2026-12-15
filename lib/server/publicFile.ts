import { existsSync } from "node:fs";
import { join } from "node:path";

/**
 * Build-time check that a file exists in public/. Call only from
 * getStaticProps so a missing portrait never breaks the build.
 */
export function publicFileExists(urlPath: string): boolean {
  return existsSync(join(process.cwd(), "public", urlPath.replace(/^\//, "")));
}
