"use client";

import Image from "next/image";
import { projects, type Project } from "@/lib/projects";
import { useApp } from "@/lib/store";
import { TILE_ASPECT_CSS } from "@/lib/config";

export function CoverGrid() {
  const openViewer = useApp((s) => s.openViewer);

  return (
    <div className="mx-auto max-w-[1700px] px-3 pb-24 pt-20 sm:px-6 sm:pt-24">
      {projects.map((p, pIndex) => (
        <ProjectBlock
          key={p.slug}
          project={p}
          first={pIndex === 0}
          onOpen={(i) => openViewer(p, i)}
        />
      ))}
    </div>
  );
}

function ProjectBlock({
  project,
  first,
  onOpen,
}: {
  project: Project;
  first: boolean;
  onOpen: (index: number) => void;
}) {
  const heroes = project.slides.slice(0, 2);
  const rest = project.slides.slice(2);

  return (
    <section className={first ? "" : "mt-16 border-t border-line pt-16 sm:mt-24 sm:pt-24"}>
      {/* Two side-by-side hero images mark the start of a project */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5">
        {heroes.map((s, i) => (
          <button
            key={s.number}
            type="button"
            onClick={() => onOpen(i)}
            aria-label={`${project.title} — open`}
            className="group relative block overflow-hidden rounded-[6px] bg-paper-2"
          >
            <span className="relative block" style={{ aspectRatio: TILE_ASPECT_CSS }}>
              <Image
                src={s.full}
                alt={project.title}
                fill
                sizes="(min-width:1700px) 850px, 50vw"
                className="object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.02]"
                priority={first}
              />
            </span>
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[6px] ring-1 ring-inset ring-white/10"
            />
          </button>
        ))}
      </div>

      {/* Remaining slides, four across */}
      {rest.length > 0 && (
        <div className="mt-3 grid grid-cols-2 gap-3 sm:mt-5 sm:gap-5 md:grid-cols-4">
          {rest.map((s, i) => (
            <button
              key={s.number}
              type="button"
              onClick={() => onOpen(i + 2)}
              aria-label={`${project.title} slide ${s.number}`}
              className="group relative overflow-hidden rounded-[5px] bg-paper-2"
            >
              <span className="relative block" style={{ aspectRatio: TILE_ASPECT_CSS }}>
                <Image
                  src={s.thumb}
                  alt={project.title}
                  fill
                  sizes="(min-width:768px) 25vw, 50vw"
                  className="object-cover transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
                  loading="lazy"
                />
              </span>
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-[5px] ring-1 ring-inset ring-white/10"
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
