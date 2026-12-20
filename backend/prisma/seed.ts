import path from "path";
import prisma from "../src/lib/prisma";
import { formatValidationReport, validateDataDirectory } from "../src/lib/dataValidator";

/**
 * Main database seed execution function.
 * Runs shared dry-run data validation first and aborts before any database write if invalid.
 * ContactMessage is strictly NEVER touched.
 */
async function main() {
  console.log("=========================================");
  console.log(" IIC Website Database Seeding");
  console.log("=========================================");

  const dataDir = path.join(__dirname, "..", "data");
  const imagesDir = path.join(__dirname, "..", "..", "frontend", "public", "images");

  // 1. Validate all 6 data files using the shared validator before touching the database
  const validation = validateDataDirectory({
    dataDir,
    imagesDir,
    requireAllFiles: true,
  });

  if (!validation.valid) {
    console.error(formatValidationReport(validation));
    throw new Error("Seed aborted because data validation failed.");
  }

  if (validation.unusedImages.length > 0) {
    console.warn(
      `[WARN] ${validation.unusedImages.length} image file(s) in frontend/public/images/ are not used by backend/data/.`
    );
  }

  const { projects, events, achievements, patents, media_coverage, team_members } =
    validation.datasets;

  console.log("All data successfully validated!");

  // 2. Clear and re-insert ONLY the 6 content models in ONE single transaction
  // ContactMessage is explicitly excluded and preserved
  console.log("Executing atomic database transaction to seed content models...");

  await prisma.$transaction(async (tx) => {
    console.log(" - Clearing existing content records...");
    await tx.project.deleteMany();
    await tx.event.deleteMany();
    await tx.achievement.deleteMany();
    await tx.patent.deleteMany();
    await tx.mediaCoverage.deleteMany();
    await tx.teamMember.deleteMany();

    console.log(` - Inserting ${projects.length} projects...`);
    await tx.project.createMany({ data: projects });

    console.log(` - Inserting ${events.length} events...`);
    await tx.event.createMany({ data: events });

    console.log(` - Inserting ${achievements.length} achievements...`);
    await tx.achievement.createMany({ data: achievements });

    console.log(` - Inserting ${patents.length} patents...`);
    await tx.patent.createMany({ data: patents });

    console.log(` - Inserting ${media_coverage.length} media coverage articles...`);
    await tx.mediaCoverage.createMany({ data: media_coverage });

    console.log(` - Inserting ${team_members.length} team members...`);
    await tx.teamMember.createMany({ data: team_members });
  });

  console.log("=========================================");
  console.log("Database seed completed successfully!");
  console.log("=========================================");
}

main()
  .catch((e) => {
    console.error("Seed execution failed:", e.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
