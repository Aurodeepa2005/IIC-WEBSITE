import fs from "fs";
import path from "path";

export type FieldType = "string" | "nullable-string" | "int";

export interface ModelSpec {
  fileName: string;
  labelKey: "title" | "name";
  fields: Record<string, FieldType>;
  requiredStrings: string[];
  enumChecks?: Record<string, readonly (string | null)[]>;
}

export const MODEL_SPECS: readonly ModelSpec[] = [
  {
    fileName: "projects.json",
    labelKey: "title",
    fields: {
      title: "string",
      description: "string",
      image_path: "string",
      display_order: "int",
    },
    requiredStrings: ["title", "description", "image_path"],
  },
  {
    fileName: "events.json",
    labelKey: "title",
    fields: {
      title: "string",
      description: "string",
      image_path: "string",
      display_order: "int",
    },
    requiredStrings: ["title", "description", "image_path"],
  },
  {
    fileName: "achievements.json",
    labelKey: "title",
    fields: {
      title: "string",
      description: "string",
      image_path: "nullable-string",
    },
    requiredStrings: ["title", "description"],
  },
  {
    fileName: "patents.json",
    labelKey: "title",
    fields: {
      title: "string",
      patent_number: "nullable-string",
      status: "nullable-string",
      attribution: "nullable-string",
      image_path: "nullable-string",
      display_order: "int",
    },
    requiredStrings: ["title"],
    enumChecks: {
      status: ["filed", "granted", null],
    },
  },
  {
    fileName: "media_coverage.json",
    labelKey: "title",
    fields: {
      title: "string",
      description: "string",
      image_path: "string",
      display_order: "int",
    },
    requiredStrings: ["title", "description", "image_path"],
  },
  {
    fileName: "team_members.json",
    labelKey: "name",
    fields: {
      name: "string",
      role: "string",
      member_type: "string",
      batch: "nullable-string",
      image_path: "string",
      linkedin_url: "nullable-string",
      github_url: "nullable-string",
      display_order: "int",
    },
    requiredStrings: ["name", "role", "member_type", "image_path"],
    enumChecks: {
      member_type: ["coordinator", "member"],
    },
  },
];

export interface ValidatedDatasets {
  projects: any[];
  events: any[];
  achievements: any[];
  patents: any[];
  media_coverage: any[];
  team_members: any[];
}

export interface FileReport {
  fileName: string;
  count: number;
  status: "OK" | "MISSING_SKIPPED" | "FAILED";
}

export interface ValidationResult {
  valid: boolean;
  dataDir: string;
  imagesDir: string;
  files: FileReport[];
  errors: string[];
  warnings: string[];
  unusedImages: string[];
  datasets: ValidatedDatasets;
}

/**
 * Recursively collects POSIX relative paths under `rootDir`, skipping `_placeholders/`.
 */
function collectPublicImages(rootDir: string, currentDir = rootDir): string[] {
  if (!fs.existsSync(rootDir)) return [];

  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));

  const results: string[] = [];
  for (const entry of entries) {
    if (entry.name.toLowerCase() === "_placeholders") continue;

    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectPublicImages(rootDir, fullPath));
    } else if (entry.isFile()) {
      const relPosix = path.relative(rootDir, fullPath).split(path.sep).join("/");
      results.push(relPosix);
    }
  }
  return results;
}

/**
 * Validates exact path case-sensitively when verifying `/images/...` references on disk.
 */
function existsExactCase(baseDir: string, segments: string[]): boolean {
  let cursor = baseDir;
  for (const segment of segments) {
    if (!fs.existsSync(cursor)) return false;
    const entries = fs.readdirSync(cursor);
    if (!entries.includes(segment)) return false;
    cursor = path.join(cursor, segment);
  }
  return fs.existsSync(cursor) && fs.statSync(cursor).isFile();
}

/**
 * Validates all model JSON files in `dataDir` against schema keys, types, enums,
 * duplicate titles/names, and on-disk image references under `frontend/public/images/`.
 * Never connects to PostgreSQL.
 */
export function validateDataDirectory(options: {
  dataDir: string;
  imagesDir: string;
  requireAllFiles?: boolean;
}): ValidationResult {
  const { dataDir, imagesDir, requireAllFiles = false } = options;

  const errors: string[] = [];
  const warnings: string[] = [];
  const fileReports: FileReport[] = [];
  const referencedImagePaths = new Set<string>();

  const datasets: ValidatedDatasets = {
    projects: [],
    events: [],
    achievements: [],
    patents: [],
    media_coverage: [],
    team_members: [],
  };

  if (!fs.existsSync(dataDir) || !fs.statSync(dataDir).isDirectory()) {
    errors.push(`Data directory does not exist: ${dataDir}`);
    return {
      valid: false,
      dataDir,
      imagesDir,
      files: fileReports,
      errors,
      warnings,
      unusedImages: [],
      datasets,
    };
  }

  // Flag unknown .json files in dataDir
  const knownFileNames = new Set(MODEL_SPECS.map((m) => m.fileName));
  const dirEntries = fs.readdirSync(dataDir, { withFileTypes: true });
  for (const entry of dirEntries) {
    if (entry.isFile() && entry.name.toLowerCase().endsWith(".json")) {
      if (!knownFileNames.has(entry.name)) {
        errors.push(`Unknown JSON file in ${dataDir}: "${entry.name}" does not match any database model.`);
      }
    }
  }

  let validatedFileCount = 0;

  for (const spec of MODEL_SPECS) {
    const filePath = path.join(dataDir, spec.fileName);
    if (!fs.existsSync(filePath)) {
      if (requireAllFiles) {
        errors.push(`Missing required data file: ${filePath}`);
        fileReports.push({ fileName: spec.fileName, count: 0, status: "FAILED" });
      } else {
        warnings.push(`${spec.fileName} is not present in ${dataDir} (skipped)`);
        fileReports.push({ fileName: spec.fileName, count: 0, status: "MISSING_SKIPPED" });
      }
      continue;
    }

    let parsed: unknown;
    try {
      const raw = fs.readFileSync(filePath, "utf8");
      const text = raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw;
      parsed = JSON.parse(text);
    } catch (err: any) {
      errors.push(`${spec.fileName}: invalid JSON (${err.message})`);
      fileReports.push({ fileName: spec.fileName, count: 0, status: "FAILED" });
      continue;
    }

    if (!Array.isArray(parsed)) {
      errors.push(`${spec.fileName}: root value must be a JSON array.`);
      fileReports.push({ fileName: spec.fileName, count: 0, status: "FAILED" });
      continue;
    }

    validatedFileCount += 1;
    const expectedKeys = Object.keys(spec.fields);
    const seenLabels = new Map<string, number>();
    let fileErrorStart = errors.length;

    parsed.forEach((row, index) => {
      const entryNum = index + 1;

      if (typeof row !== "object" || row === null || Array.isArray(row)) {
        errors.push(`${spec.fileName} entry #${entryNum}: must be a JSON object.`);
        return;
      }

      const record = row as Record<string, unknown>;
      const rawLabel = record[spec.labelKey];
      const entryTitle =
        typeof rawLabel === "string" && rawLabel.trim() ? rawLabel.trim() : `#${entryNum}`;

      // 1. Exact keys check (no unknown keys, no missing keys)
      const actualKeys = Object.keys(record);
      for (const key of actualKeys) {
        if (!expectedKeys.includes(key)) {
          errors.push(
            `${spec.fileName} entry #${entryNum} ("${entryTitle}"): unknown key "${key}".`
          );
        }
      }
      for (const key of expectedKeys) {
        if (!Object.prototype.hasOwnProperty.call(record, key)) {
          errors.push(
            `${spec.fileName} entry #${entryNum} ("${entryTitle}"): missing key "${key}".`
          );
        }
      }

      // 2. Field types & required non-empty strings
      for (const [key, fieldType] of Object.entries(spec.fields)) {
        if (!Object.prototype.hasOwnProperty.call(record, key)) continue;
        const val = record[key];

        if (fieldType === "string") {
          if (typeof val !== "string") {
            errors.push(
              `${spec.fileName} entry #${entryNum} ("${entryTitle}"): "${key}" must be a string.`
            );
          } else if (spec.requiredStrings.includes(key) && val.trim() === "") {
            errors.push(
              `${spec.fileName} entry #${entryNum} ("${entryTitle}"): required field "${key}" cannot be empty.`
            );
          }
        } else if (fieldType === "nullable-string") {
          if (val !== null && typeof val !== "string") {
            errors.push(
              `${spec.fileName} entry #${entryNum} ("${entryTitle}"): "${key}" must be a string or null.`
            );
          } else if (typeof val === "string" && val.trim() === "") {
            errors.push(
              `${spec.fileName} entry #${entryNum} ("${entryTitle}"): optional string "${key}" must be null instead of empty string.`
            );
          }
        } else if (fieldType === "int") {
          if (typeof val !== "number" || !Number.isInteger(val)) {
            errors.push(
              `${spec.fileName} entry #${entryNum} ("${entryTitle}"): "${key}" must be an integer number.`
            );
          }
        }
      }

      // 3. Enum checks
      if (spec.enumChecks) {
        for (const [enumKey, allowed] of Object.entries(spec.enumChecks)) {
          if (Object.prototype.hasOwnProperty.call(record, enumKey)) {
            const val = record[enumKey];
            if (!allowed.includes(val as string | null)) {
              const formatted = allowed.map((v) => (v === null ? "null" : `'${v}'`)).join(", ");
              errors.push(
                `${spec.fileName} entry #${entryNum} ("${entryTitle}"): invalid "${enumKey}" value ${JSON.stringify(val)}. Allowed: ${formatted}.`
              );
            }
          }
        }
      }

      // 4. Duplicate title / name check within file
      if (typeof rawLabel === "string" && rawLabel.trim()) {
        const dedupeKey = rawLabel.trim().toLowerCase();
        if (seenLabels.has(dedupeKey)) {
          errors.push(
            `${spec.fileName} entry #${entryNum} ("${entryTitle}"): duplicate ${spec.labelKey} (first seen at entry #${seenLabels.get(dedupeKey)}).`
          );
        } else {
          seenLabels.set(dedupeKey, entryNum);
        }
      }

      // 5. Image existence check under frontend/public/images/
      const imagePath = record.image_path;
      if (imagePath !== null && imagePath !== undefined) {
        if (typeof imagePath === "string" && imagePath.trim() !== "") {
          if (!imagePath.startsWith("/images/")) {
            errors.push(
              `${spec.fileName} | "${entryTitle}" | expected path under /images/, got "${imagePath}"`
            );
          } else {
            const relFromImages = imagePath.slice("/images/".length);
            const expectedDiskPath = path.join(imagesDir, ...relFromImages.split("/"));
            const existsExact = existsExactCase(imagesDir, relFromImages.split("/"));
            if (!existsExact) {
              errors.push(
                `${spec.fileName} | "${entryTitle}" | image missing at "${expectedDiskPath}" (from image_path "${imagePath}")`
              );
            } else {
              referencedImagePaths.add(relFromImages);
            }
          }
        }
      }
    });

    const datasetKey = spec.fileName.replace(".json", "") as keyof ValidatedDatasets;
    datasets[datasetKey] = parsed;

    const failedThisFile = errors.length > fileErrorStart;
    fileReports.push({
      fileName: spec.fileName,
      count: parsed.length,
      status: failedThisFile ? "FAILED" : "OK",
    });
  }

  if (validatedFileCount === 0) {
    errors.push(`No recognized model JSON files found in ${dataDir}.`);
  }

  // Warn about image files under frontend/public/images/ (excluding _placeholders/) not used by any JSON entry
  const existingImages = collectPublicImages(imagesDir);
  const unusedImages = existingImages.filter((rel) => !referencedImagePaths.has(rel));

  return {
    valid: errors.length === 0,
    dataDir,
    imagesDir,
    files: fileReports,
    errors,
    warnings,
    unusedImages,
    datasets,
  };
}

/**
 * Formats a readable summary report for CLI output (stdout/stderr).
 */
export function formatValidationReport(result: ValidationResult): string {
  const lines: string[] = [];
  lines.push("=========================================");
  lines.push(" IIC Data Dry-Run Validation");
  lines.push("=========================================");
  lines.push(`Data folder  : ${result.dataDir}`);
  lines.push(`Images folder: ${result.imagesDir}`);
  lines.push("");
  lines.push("Files checked:");
  for (const f of result.files) {
    lines.push(`  - ${f.fileName.padEnd(20)} ${String(f.count).padStart(3)} entries   [${f.status}]`);
  }

  lines.push("");
  lines.push(`Errors (${result.errors.length}):`);
  if (result.errors.length === 0) {
    lines.push("  None");
  } else {
    for (const err of result.errors) {
      lines.push(`  [ERROR] ${err}`);
    }
  }

  lines.push("");
  lines.push(`Warnings (${result.warnings.length + result.unusedImages.length}):`);
  if (result.warnings.length === 0 && result.unusedImages.length === 0) {
    lines.push("  None");
  } else {
    for (const w of result.warnings) {
      lines.push(`  [WARN] ${w}`);
    }
    if (result.unusedImages.length > 0) {
      lines.push("  [WARN] Image files in frontend/public/images/ (excluding _placeholders/) not referenced by any JSON entry:");
      for (const rel of result.unusedImages) {
        lines.push(`         - /images/${rel}`);
      }
    }
  }

  lines.push("");
  lines.push(result.valid ? "RESULT: VALIDATION PASSED" : "RESULT: VALIDATION FAILED");
  lines.push("=========================================");
  return lines.join("\n");
}
