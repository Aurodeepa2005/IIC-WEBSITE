import fs from "fs";
import path from "path";
import { formatValidationReport, validateDataDirectory } from "../src/lib/dataValidator";

const BACKEND_DIR = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(BACKEND_DIR, "..");
const DEFAULT_IMAGES_DIR = path.join(REPO_ROOT, "frontend", "public", "images");

/**
 * Resolves the optional folder argument passed to `npm run validate:data -- <folder>`.
 * Supports both `backend/data/_real` (repo-relative) and `data/_real` (backend-relative).
 */
function resolveTargetDataDir(arg?: string): string {
  if (!arg) {
    return path.join(BACKEND_DIR, "data");
  }
  if (path.isAbsolute(arg)) {
    return arg;
  }

  const fromCwd = path.resolve(process.cwd(), arg);
  if (fs.existsSync(fromCwd)) {
    return fromCwd;
  }

  const fromRepoRoot = path.resolve(REPO_ROOT, arg);
  if (fs.existsSync(fromRepoRoot)) {
    return fromRepoRoot;
  }

  return path.resolve(BACKEND_DIR, arg);
}

const rawArg = process.argv.slice(2).find((token) => token !== "--");
const targetDataDir = resolveTargetDataDir(rawArg);

const result = validateDataDirectory({
  dataDir: targetDataDir,
  imagesDir: DEFAULT_IMAGES_DIR,
  requireAllFiles: false,
});

console.log(formatValidationReport(result));

if (!result.valid) {
  process.exit(1);
}
