import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FRONTEND_DIR = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(FRONTEND_DIR, "..");
const INPUT_DIR = path.join(REPO_ROOT, "image-originals");
const RESOURCES_DIR = path.join(REPO_ROOT, "resources");
const OUTPUT_DIR = path.join(FRONTEND_DIR, "public", "images");

const KB = 1024;
const PHOTO_EXTENSIONS = new Set([".jpg", ".jpeg", ".png"]);
const IGNORED_FILES = new Set([".ds_store", "thumbs.db", "desktop.ini", ".gitkeep"]);

const isDryRun = process.argv.includes("--dry-run");

/**
 * Normalizes a file base name into lowercase ASCII with runs of spaces/special
 * characters collapsed into single hyphens.
 */
function normalizeBaseName(baseName) {
  return baseName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Converts OS paths into forward-slash POSIX paths for display and web URL matching.
 */
function toPosix(filePath) {
  return filePath.split(path.sep).join("/");
}

/**
 * Formats a byte count cleanly in B, KB, or MB.
 */
function formatBytes(bytes) {
  if (bytes < KB) return `${bytes} B`;
  if (bytes < KB * KB) return `${(bytes / KB).toFixed(1)} KB`;
  return `${(bytes / (KB * KB)).toFixed(2)} MB`;
}

/**
 * Recursively collects file paths relative to `rootDir`, skipping any `_placeholders` directory.
 */
async function collectFiles(rootDir, currentDir = rootDir) {
  if (!fs.existsSync(rootDir)) return [];

  const entries = await fsp.readdir(currentDir, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));

  const results = [];
  for (const entry of entries) {
    if (entry.name.toLowerCase() === "_placeholders") continue;

    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      const nested = await collectFiles(rootDir, fullPath);
      results.push(...nested);
    } else if (entry.isFile()) {
      results.push(path.relative(rootDir, fullPath));
    }
  }
  return results;
}

/**
 * Determines the processing rule for a relative input path inside image-originals/.
 */
function getProcessingRule(relInputPath) {
  const parts = toPosix(relInputPath).split("/");
  const topFolder = parts.length > 1 ? parts[0].toLowerCase() : "";
  const extLower = path.extname(relInputPath).toLowerCase();

  if (topFolder === "brand") {
    if (extLower === ".svg") {
      return {
        label: "brand-svg (copy)",
        kind: "copy-svg",
        outputExt: ".svg",
        warnLimitBytes: 400 * KB,
        resizeDesc: "original svg",
      };
    }
    if (extLower === ".png") {
      return {
        label: "brand-png (max 1200w)",
        kind: "optimize-png",
        outputExt: ".png",
        maxWidth: 1200,
        warnLimitBytes: 400 * KB,
        resizeDesc: "<=1200w png",
      };
    }
    return {
      label: "brand-webp (max 1200w, q80)",
      kind: "webp-fit",
      outputExt: ".webp",
      maxWidth: 1200,
      quality: 80,
      warnLimitBytes: 400 * KB,
      resizeDesc: "<=1200w webp q80",
    };
  }

  if (topFolder === "team") {
    return {
      label: "team (400x400 cover, q80)",
      kind: "webp-square",
      outputExt: ".webp",
      width: 400,
      height: 400,
      quality: 80,
      warnLimitBytes: 400 * KB,
      resizeDesc: "400x400 cover q80",
    };
  }

  if (topFolder === "media" || topFolder === "media_coverage") {
    return {
      label: "media (max 1600w, q85)",
      kind: "webp-fit",
      outputExt: ".webp",
      maxWidth: 1600,
      quality: 85,
      warnLimitBytes: 800 * KB,
      resizeDesc: "<=1600w webp q85",
    };
  }

  if (topFolder === "events") {
    return {
      label: "events (max 1200w, q80)",
      kind: "webp-fit",
      outputExt: ".webp",
      maxWidth: 1200,
      quality: 80,
      warnLimitBytes: 400 * KB,
      resizeDesc: "<=1200w webp q80",
    };
  }

  return {
    label: "default (max 1200w, q80)",
    kind: "webp-fit",
    outputExt: ".webp",
    maxWidth: 1200,
    quality: 80,
    warnLimitBytes: 400 * KB,
    resizeDesc: "<=1200w webp q80",
  };
}

/**
 * Classifies and validates all input files, detecting unsupported formats and output collisions.
 */
function planJobs(relFiles) {
  const unsupported = [];
  const planned = [];
  const targetBuckets = new Map();

  for (const relInput of relFiles) {
    const fileName = path.basename(relInput);
    const fileLower = fileName.toLowerCase();
    if (IGNORED_FILES.has(fileLower)) continue;

    const extLower = path.extname(fileName).toLowerCase();
    const parts = toPosix(relInput).split("/");
    const topFolder = parts.length > 1 ? parts[0].toLowerCase() : "";

    const isAllowedSvg = topFolder === "brand" && extLower === ".svg";
    const isPhoto = PHOTO_EXTENSIONS.has(extLower);

    if (!isAllowedSvg && !isPhoto) {
      unsupported.push({
        relInput: toPosix(relInput),
        ext: extLower || "(no extension)",
        hint:
          extLower === ".svg"
            ? "SVG files are only allowed inside image-originals/brand/"
            : "Only JPG, JPEG, and PNG photos (plus SVG inside brand/) are supported. Please convert first.",
      });
      continue;
    }

    const rule = getProcessingRule(relInput);
    const rawBase = path.basename(fileName, path.extname(fileName));
    const normalizedBase = normalizeBaseName(rawBase);

    if (!normalizedBase) {
      unsupported.push({
        relInput: toPosix(relInput),
        ext: extLower,
        hint: "Filename produced an empty normalized output name; rename using letters or digits.",
      });
      continue;
    }

    const relDir = path.dirname(relInput);
    const relOutput =
      relDir === "."
        ? `${normalizedBase}${rule.outputExt}`
        : path.join(relDir, `${normalizedBase}${rule.outputExt}`);
    const relOutputPosix = toPosix(relOutput);

    if (relOutputPosix.toLowerCase().startsWith("_placeholders/")) {
      continue;
    }

    const bucketKey = relOutputPosix.toLowerCase();
    const job = {
      relInputPosix: toPosix(relInput),
      relOutputPosix,
      absInput: path.join(INPUT_DIR, relInput),
      absOutput: path.join(OUTPUT_DIR, relOutput),
      webPath: `/images/${relOutputPosix}`,
      rule,
    };

    planned.push(job);
    const list = targetBuckets.get(bucketKey) || [];
    list.push(job);
    targetBuckets.set(bucketKey, list);
  }

  const collisions = [];
  for (const [, jobs] of targetBuckets.entries()) {
    if (jobs.length > 1) {
      collisions.push({
        target: jobs[0].relOutputPosix,
        inputs: jobs.map((j) => j.relInputPosix),
      });
    }
  }

  return { unsupported, planned, collisions };
}

/**
 * Processes a single image into a Buffer without touching the original file.
 * Applies EXIF orientation first (.rotate()) and strips all metadata.
 */
async function transformImageToBuffer(job) {
  if (job.rule.kind === "copy-svg") {
    return fsp.readFile(job.absInput);
  }

  // .rotate() with no arguments applies EXIF orientation and strips EXIF/GPS/XMP unless .withMetadata() is called.
  let pipeline = sharp(job.absInput).rotate();

  if (job.rule.kind === "webp-square") {
    pipeline = pipeline
      .resize(job.rule.width, job.rule.height, {
        fit: "cover",
        position: "centre",
      })
      .webp({ quality: job.rule.quality });
  } else if (job.rule.kind === "optimize-png") {
    pipeline = pipeline
      .resize({
        width: job.rule.maxWidth,
        withoutEnlargement: true,
      })
      .png({
        compressionLevel: 9,
        adaptiveFiltering: true,
        effort: 10,
      });
  } else {
    pipeline = pipeline
      .resize({
        width: job.rule.maxWidth,
        withoutEnlargement: true,
      })
      .webp({ quality: job.rule.quality });
  }

  return pipeline.toBuffer();
}

/**
 * Parses an RFC-4180 CSV string supporting quoted commas, escaped quotes (""), and multi-line fields.
 */
function parseCsv(content) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  const text = content.charCodeAt(0) === 0xfeff ? content.slice(1) : content;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];

    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\r") {
      if (text[i + 1] === "\n") i += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  if (rows.length === 0) return [];
  const headers = rows[0].map((h) => h.trim());
  const records = [];

  for (let r = 1; r < rows.length; r += 1) {
    const cells = rows[r];
    if (cells.length === 1 && cells[0].trim() === "") continue;
    const record = {};
    for (let c = 0; c < headers.length; c += 1) {
      record[headers[c]] = (cells[c] ?? "").trim();
    }
    records.push({ rowNumber: r + 1, record });
  }

  return records;
}

/**
 * Computes Levenshtein edit distance between two strings for nearest-file hints.
 */
function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

/**
 * Finds the nearest candidate output file for a missing CSV image_path.
 */
function findNearestCandidate(targetWebPath, candidates) {
  if (candidates.length === 0) return null;

  const targetFile = path.posix.basename(targetWebPath).toLowerCase();
  const targetStem = path.posix.basename(targetFile, path.posix.extname(targetFile));

  let best = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const candidate of candidates) {
    const candFile = path.posix.basename(candidate.webPath).toLowerCase();
    const candStem = path.posix.basename(candFile, path.posix.extname(candFile));

    let score;
    if (candFile === targetFile) {
      score = -100;
    } else if (candStem === targetStem) {
      score = -50;
    } else {
      score = levenshtein(targetStem, candStem);
      if (candStem.includes(targetStem) || targetStem.includes(candStem)) {
        score -= 2;
      }
    }

    if (score < bestScore) {
      bestScore = score;
      best = candidate;
    }
  }

  return best;
}

/**
 * Renders a simple padded ASCII table to stdout.
 */
function printTable(headers, rows) {
  if (rows.length === 0) {
    console.log("  (no image files found to process)");
    return;
  }

  const widths = headers.map((header, idx) =>
    Math.max(header.length, ...rows.map((r) => String(r[idx]).length))
  );

  const formatRow = (cols) =>
    cols.map((col, idx) => String(col).padEnd(widths[idx])).join("  |  ");

  const headerLine = formatRow(headers);
  const separator = widths.map((w) => "-".repeat(w)).join("--+--");

  console.log(headerLine);
  console.log(separator);
  for (const row of rows) {
    console.log(formatRow(row));
  }
}

/**
 * Builds the combined set of available image paths (existing public/images excluding
 * _placeholders, merged with files generated/planned in this run).
 */
async function collectAvailableOutputCandidates(plannedJobs) {
  const existingRelFiles = await collectFiles(OUTPUT_DIR);
  const map = new Map();

  for (const relPath of existingRelFiles) {
    const relPosix = toPosix(relPath);
    if (relPosix.toLowerCase().startsWith("_placeholders/")) continue;
    const webPath = `/images/${relPosix}`;
    const folder = path.posix.dirname(relPosix);
    map.set(webPath.toLowerCase(), {
      webPath,
      fileName: path.posix.basename(relPosix),
      folder: folder === "." ? "(root)" : folder,
    });
  }

  for (const job of plannedJobs) {
    const folder = path.posix.dirname(job.relOutputPosix);
    map.set(job.webPath.toLowerCase(), {
      webPath: job.webPath,
      fileName: path.posix.basename(job.relOutputPosix),
      folder: folder === "." ? "(root)" : folder,
    });
  }

  return Array.from(map.values()).sort((a, b) => a.webPath.localeCompare(b.webPath));
}

/**
 * Reconciles every CSV in resources/ (except team_members.csv) against available outputs.
 */
async function reconcileCsvs(plannedJobs) {
  console.log("\n=== CSV RECONCILIATION (resources/) ===");

  if (!fs.existsSync(RESOURCES_DIR)) {
    console.log(`[WARN] resources/ directory not found at ${RESOURCES_DIR}`);
    return;
  }

  const csvFiles = (await fsp.readdir(RESOURCES_DIR))
    .filter((f) => f.toLowerCase().endsWith(".csv"))
    .filter((f) => f.toLowerCase() !== "team_members.csv")
    .sort((a, b) => a.localeCompare(b));

  if (csvFiles.length === 0) {
    console.log("  No CSV files found to reconcile (team_members.csv is skipped).");
    return;
  }

  const candidates = await collectAvailableOutputCandidates(plannedJobs);
  const candidateByLowerPath = new Map(candidates.map((c) => [c.webPath.toLowerCase(), c]));
  const referencedLowerPaths = new Set();

  let okCount = 0;
  let missingCount = 0;
  let emptyCount = 0;

  for (const csvFile of csvFiles) {
    const fullCsvPath = path.join(RESOURCES_DIR, csvFile);
    const content = await fsp.readFile(fullCsvPath, "utf8");
    const rows = parseCsv(content);

    console.log(`\n-- ${csvFile} (${rows.length} rows) --`);

    for (const { rowNumber, record } of rows) {
      const label = (record.title || record.name || `row ${rowNumber}`).replace(/\s+/g, " ");
      const rawPath = (record.image_path || "").trim();

      if (!rawPath || rawPath.toLowerCase() === "null") {
        emptyCount += 1;
        console.log(`  EMPTY   [row ${rowNumber}] ${label} (empty/null -> skipped)`);
        continue;
      }

      const normalizedWebPath = toPosix(rawPath).startsWith("/")
        ? toPosix(rawPath)
        : `/${toPosix(rawPath)}`;
      const lookupKey = normalizedWebPath.toLowerCase();
      const matched = candidateByLowerPath.get(lookupKey);

      if (matched) {
        okCount += 1;
        referencedLowerPaths.add(matched.webPath.toLowerCase());
        if (matched.webPath !== normalizedWebPath) {
          console.log(
            `  OK*     [row ${rowNumber}] ${normalizedWebPath} (case differs on disk: ${matched.webPath})`
          );
        } else {
          console.log(`  OK      [row ${rowNumber}] ${normalizedWebPath}`);
        }
      } else {
        missingCount += 1;
        const nearest = findNearestCandidate(normalizedWebPath, candidates);
        console.log(`  MISSING [row ${rowNumber}] ${normalizedWebPath} ("${label}")`);
        if (nearest) {
          console.log(
            `          -> nearest match: ${nearest.fileName} (found in folder "${nearest.folder}/" -> ${nearest.webPath})`
          );
        } else {
          console.log("          -> no candidate images found in frontend/public/images/");
        }
      }
    }
  }

  console.log(`\nReconcile summary: ${okCount} OK, ${missingCount} MISSING, ${emptyCount} EMPTY/NULL`);

  const unreferenced = candidates.filter(
    (c) => !referencedLowerPaths.has(c.webPath.toLowerCase())
  );

  console.log("\n=== UNREFERENCED OUTPUT FILES (WARNINGS ONLY) ===");
  if (unreferenced.length === 0) {
    console.log("  None — every output image is referenced by at least one CSV row.");
  } else {
    for (const item of unreferenced) {
      const topFolder = item.folder.split("/")[0].toLowerCase();
      const note =
        topFolder === "brand" || topFolder === "home" || topFolder === "team"
          ? ` [note: ${topFolder}/ has no reconciled CSV]`
          : "";
      console.log(`  [WARN] Unreferenced: ${item.webPath}${note}`);
    }
  }
}

async function main() {
  console.log(
    isDryRun
      ? "=== IIC IMAGE OPTIMIZER [DRY RUN — NO FILES WILL BE WRITTEN] ==="
      : "=== IIC IMAGE OPTIMIZER ==="
  );
  console.log(`Input : ${INPUT_DIR}`);
  console.log(`Output: ${OUTPUT_DIR}`);

  if (!fs.existsSync(INPUT_DIR)) {
    console.error(`[ERROR] Input folder not found: ${INPUT_DIR}`);
    process.exit(1);
  }

  const allRelFiles = await collectFiles(INPUT_DIR);
  const { unsupported, planned, collisions } = planJobs(allRelFiles);

  if (unsupported.length > 0) {
    console.log("\n=== LOUD WARNING: UNSUPPORTED IMAGE FORMATS DETECTED ===");
    for (const item of unsupported) {
      console.warn(`  [WARN] Skipping ${item.relInput} (${item.ext}) -> ${item.hint}`);
    }
  }

  if (collisions.length > 0) {
    console.error("\n[ERROR] Output filename collision detected. Aborting without overwriting:");
    for (const col of collisions) {
      console.error(`  Target: /images/${col.target}`);
      for (const src of col.inputs) {
        console.error(`    <- ${src}`);
      }
    }
    process.exit(1);
  }

  const tableRows = [];
  const sizeWarnings = [];

  for (const job of planned) {
    const inputStat = await fsp.stat(job.absInput);
    const outBuffer = await transformImageToBuffer(job);
    const targetExists = fs.existsSync(job.absOutput);

    let status;
    if (isDryRun) {
      status = targetExists ? "WOULD OVERWRITE" : "WOULD CREATE";
    } else {
      await fsp.mkdir(path.dirname(job.absOutput), { recursive: true });
      await fsp.writeFile(job.absOutput, outBuffer);
      status = targetExists ? "UPDATED" : "CREATED";
    }

    tableRows.push([
      job.relInputPosix,
      job.relOutputPosix,
      job.rule.resizeDesc,
      formatBytes(inputStat.size),
      formatBytes(outBuffer.length),
      status,
    ]);

    if (outBuffer.length > job.rule.warnLimitBytes) {
      const limitLabel = job.rule.warnLimitBytes === 800 * KB ? "800 KB (media)" : "400 KB";
      sizeWarnings.push(
        `[WARN] ${job.webPath} is ${formatBytes(outBuffer.length)} (exceeds ${limitLabel})`
      );
    }
  }

  console.log("\n=== OPTIMIZATION RESULTS ===");
  printTable(["Original", "Output", "Rule", "Original Size", "Output Size", "Status"], tableRows);

  if (sizeWarnings.length > 0) {
    console.log("\n=== SIZE WARNINGS ===");
    for (const warning of sizeWarnings) {
      console.warn(`  ${warning}`);
    }
  }

  await reconcileCsvs(planned);

  if (unsupported.length > 0) {
    console.warn(
      `\n[NOTE] ${unsupported.length} unsupported file(s) were skipped with warnings above.`
    );
  }

  console.log(
    isDryRun
      ? "\nDry run finished. No files or folders were written."
      : `\nFinished processing ${planned.length} file(s). Originals were untouched.`
  );
}

main().catch((error) => {
  console.error("[ERROR] Image optimization failed:", error);
  process.exit(1);
});
