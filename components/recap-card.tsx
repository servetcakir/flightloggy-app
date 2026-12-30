"use client";

import { useEffect, useState } from "react";
import { Download, Share2 } from "lucide-react";
import { recapText, type Recap } from "@/lib/recap";
import { drawRecap, RECAP_HEIGHT, RECAP_WIDTH } from "@/lib/recap-image";

type Picture = { file: File; url: string; canShare: boolean };

/** The year as a picture. An img, so a phone can also save it with a long press. */
export function RecapCard({ recap }: { recap: Recap }) {
  const [picture, setPicture] = useState<Picture | null>(null);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    let current = true;
    let url = "";

    drawRecap(recap)
      .then((blob) => {
        if (!current) return;

        const file = new File([blob], `flightloggy-${recap.year}.png`, { type: "image/png" });
        url = URL.createObjectURL(file);
        setPicture({ file, url, canShare: navigator.canShare?.({ files: [file] }) ?? false });
      })
      .catch((error) => {
        if (current) setProblem(error instanceof Error ? error.message : "The picture could not be made.");
      });

    return () => {
      current = false;
      URL.revokeObjectURL(url);
    };
  }, [recap]);

  async function share(file: File) {
    try {
      await navigator.share({ files: [file] });
    } catch (error) {
      // Closing the share sheet is not a problem.
      if (error instanceof Error && error.name === "AbortError") return;
      setProblem("The picture could not be shared. Download it instead.");
    }
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,30rem)_minmax(0,1fr)]">
      {picture ? (
        <img
          src={picture.url}
          width={RECAP_WIDTH}
          height={RECAP_HEIGHT}
          alt={recapText(recap)}
          className="h-auto w-full rounded-2xl ring-1 ring-white/10"
        />
      ) : (
        <div
          className="flex w-full items-center justify-center rounded-2xl bg-slate-950/60 text-slate-400 ring-1 ring-white/10"
          style={{ aspectRatio: `${RECAP_WIDTH} / ${RECAP_HEIGHT}` }}
        >
          {!problem && "Drawing your year..."}
        </div>
      )}

      <div>
        <h2 className="text-xl font-semibold">Keep it or share it</h2>
        <p className="mt-2 max-w-md text-slate-400">
          The picture has your totals, routes and airports. It does not have your name, dates or flight numbers.
        </p>
        {picture && (
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href={picture.url}
              download={picture.file.name}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
            >
              <Download className="h-4 w-4" />
              Download picture
            </a>
            {picture.canShare && (
              <button
                type="button"
                onClick={() => share(picture.file)}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <Share2 className="h-4 w-4" />
                Share
              </button>
            )}
          </div>
        )}
        {problem && (
          <p role="alert" className="mt-4 text-sm text-red-300">
            {problem}
          </p>
        )}
      </div>
    </div>
  );
}
