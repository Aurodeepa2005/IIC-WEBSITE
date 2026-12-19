import React from "react";
import { Patent } from "@/lib/api";
import SafeImage from "@/components/common/SafeImage";

interface PatentCardProps {
  patent: Patent;
  index: number;
}

/**
 * Opaque ledger card for a single patent entry displayed above GridSpotlight.
 * Shows title, optional monospace patent_number, optional HUD status chip
 * ('filed' or 'granted'), optional attribution, and optional image without
 * inventing missing data.
 */
export default function PatentCard({ patent, index }: PatentCardProps) {
  const ledgerNumber = String(index + 1).padStart(2, "0");
  const patentNumber = patent.patent_number?.trim() || null;
  const attribution = patent.attribution?.trim() || null;
  const imagePath = patent.image_path?.trim() || null;
  const status = patent.status;

  return (
    <article className="h-full border border-line bg-surface p-6 md:p-7 relative flex flex-col justify-between gap-6">
      <div className="corner-bracket-tl" />
      <div className="corner-bracket-tr" />
      <div className="corner-bracket-bl" />
      <div className="corner-bracket-br" />

      <div className="space-y-5">
        {/* Top ledger header row: index & optional HUD status chip */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <span className="font-mono text-xs text-muted lowercase tracking-wider">
            {`// ledger ${ledgerNumber}`}
          </span>

          {status === "granted" ? (
            <span className="font-mono text-xs lowercase tracking-wider px-2.5 py-0.5 border border-spark/45 text-spark bg-spark/5 rounded-sm inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full bg-spark"
              />
              granted
            </span>
          ) : status === "filed" ? (
            <span className="font-mono text-xs lowercase tracking-wider px-2.5 py-0.5 border border-line-bright text-text bg-disc/40 rounded-sm inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full bg-text"
              />
              filed
            </span>
          ) : null}
        </div>

        {/* Title */}
        <h3 className="font-sans font-medium text-lg md:text-xl text-text leading-snug">
          {patent.title}
        </h3>

        {/* Metadata rows (omitted whenever null) */}
        {patentNumber || attribution ? (
          <dl className="space-y-2 border-t border-line/60 pt-4 font-mono text-xs">
            {patentNumber ? (
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <dt className="text-muted lowercase">patent no.</dt>
                <dd className="text-text tracking-wide">{patentNumber}</dd>
              </div>
            ) : null}

            {attribution ? (
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <dt className="text-muted lowercase">attribution</dt>
                <dd className="text-text font-sans text-sm font-normal">
                  {attribution}
                </dd>
              </div>
            ) : null}
          </dl>
        ) : null}
      </div>

      {/* Optional visual document (only rendered when image_path exists) */}
      {imagePath ? (
        <SafeImage
          src={imagePath}
          alt={`${patent.title} patent document`}
          aspectClass="aspect-[16/10]"
          showCornerBrackets
          placeholderLabel="document unavailable"
          imgClassName="object-cover"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
      ) : null}
    </article>
  );
}
