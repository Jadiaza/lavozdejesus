/*
==============================================================================
PROYECTO: LA VOZ DE JESUS - PWA RADIO CATOLICA
COMPONENTE: QuickAccess.tsx
VERSION: 1.2.0

DESCRIPCION:
Modulo de accesos rapidos a las secciones principales de la aplicacion.
==============================================================================
*/

import { Link } from "react-router-dom";
import { useAppTheme } from "@/features/theme/AppThemeSync";

interface QuickAccessItem {
  id: string;
  image: string;
  label: string;
  compactLabel?: string;
  compactSubtitle?: string;
  adventSubtitle?: string;
  to?: string;
}

const items: QuickAccessItem[] = [
  {
    id: "evangelio",
    image: "/icons/evangelio.png",
    label: "Evangelio",
    compactLabel: "Liturgia del día",
    compactSubtitle: "lecturas y santo",
    adventSubtitle: "Lecturas y Santo",
    to: "/lecturas-del-dia",
  },
  {
    id: "rosario",
    image: "/icons/rosario.png",
    label: "Rosario",
    compactSubtitle: "rezar ahora",
    adventSubtitle: "Rezar ahora",
    to: "/rosario",
  },
  {
    id: "podcast",
    image: "/icons/podcast.png",
    label: "Podcast",
    compactSubtitle: "escuchar",
    adventSubtitle: "Escuchar",
    to: "/podcast",
  },
  {
    id: "peticiones",
    image: "/icons/peticiones.png",
    label: "Oraciones",
    compactSubtitle: "ora y medita",
    adventSubtitle: "Orar y meditar",
    to: "/oraciones",
  },
  {
    id: "biblia",
    image: "/icons/biblia.png",
    label: "Biblia",
    compactSubtitle: "leer y meditar",
    adventSubtitle: "Leer y meditar",
    to: "/biblia",
  },
  {
    id: "programa",
    image: "/icons/programa.png",
    label: "Programacion",
    compactLabel: "Programación",
    compactSubtitle: "ver horarios",
    adventSubtitle: "Ver horarios",
    to: "/programacion",
  },
  {
    id: "donar",
    image: "/icons/donar.png",
    label: "Donar",
    to: "/donar",
  },
  {
    id: "custodia",
    image: "/icons/custodia.png",
    label: "Capilla\nVirtual",
    to: "/radio",
  },
];

const getVisibleItems = (compact: boolean) =>
  compact
    ? [items[0], items[1], items[4], items[2], items[3], items[5]]
    : items;

export const QuickAccess = ({ compact = false }: { compact?: boolean }) => {
  const { isAdviento, isNavidad } = useAppTheme();
  const isSeasonal = isAdviento || isNavidad;

  return (
    <div>
      {isSeasonal ? (
        <div className="mb-3 flex items-center gap-3 px-1">
          <span
            aria-hidden="true"
            className="h-px flex-1 bg-gradient-to-r from-transparent via-[#E8BC55]/55 to-[#E8BC55]/85"
          />
          <span className="text-[11px] font-bold uppercase tracking-[0.26em] text-white">
            Accesos R&aacute;pidos
          </span>
          <span
            aria-hidden="true"
            className="h-px flex-1 bg-gradient-to-l from-transparent via-[#E8BC55]/55 to-[#E8BC55]/85"
          />
        </div>
      ) : (
        <div className="mb-3 px-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-[var(--lvj-theme-accent)]">
          Accesos Rapidos
        </div>
      )}

      <div
        className={`grid gap-2.5 ${
          compact ? "grid-cols-3" : "grid-cols-4 md:grid-cols-8"
        }`}
      >
        {getVisibleItems(compact).map((item) => {
          const className = isNavidad
            ? "lvj-navidad-quick-card group relative flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl p-1.5 transition active:scale-95"
            : isAdviento
              ? "lvj-adviento-quick-card group relative flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl p-1.5 transition active:scale-95"
              : "group relative flex aspect-square cursor-pointer flex-col items-center justify-center gap-2.5 rounded-2xl border p-1.5 transition active:scale-95";

          const subtitle = isSeasonal
            ? item.adventSubtitle ?? item.compactSubtitle
            : item.compactSubtitle;

          const titleText = compact
            ? item.compactLabel ?? item.label
            : item.label;

          const content = (
            <>
              <span className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-radial-gold opacity-0 transition group-hover:opacity-60" />

              <span
                aria-hidden="true"
                className={`lvj-theme-icon-mask pointer-events-none relative ${
                  isSeasonal
                    ? "h-8 w-8 min-[360px]:h-9 min-[360px]:w-9 min-[380px]:h-10 min-[380px]:w-10"
                    : "h-11 w-11"
                }`}
                style={{
                  WebkitMaskImage: `url("${item.image}")`,
                  maskImage: `url("${item.image}")`,
                }}
              />

              <span className="pointer-events-none relative flex min-h-[28px] max-w-full flex-col items-center justify-start text-center leading-tight">
                {/*
                  Etiquetas con el mismo tamano y peso del skin base
                  ("Tema principal La Voz de Jesus"): solo cambia el color
                  para conservar la identidad visual de Adviento.
                */}
                <span
                  className={`${
                    isAdviento
                      ? `whitespace-pre-line text-[10px] font-semibold text-white ${
                          item.label === "Programacion" ? "-mt-1 text-[9.5px]" : ""
                        }`
                      : `whitespace-pre-line text-[10px] font-semibold text-foreground/88 ${
                          item.label === "Programacion" ? "-mt-1 text-[9.5px]" : ""
                        }`
                  }`}
                >
                  {titleText}
                </span>

                {compact && subtitle ? (
                  <span
                    className={`mt-0.5 max-w-full truncate text-[8.5px] font-medium ${
                      isAdviento ? "text-[#E6D9F5]" : "text-foreground/70"
                    }`}
                  >
                    {subtitle}
                  </span>
                ) : null}
              </span>
            </>
          );

          const defaultStyle = isAdviento
            ? undefined
            : {
                backgroundColor: "var(--lvj-theme-card)",
                borderColor: "var(--lvj-theme-border)",
                color: "var(--lvj-card-text)",
              };

          return item.to ? (
            <Link
              key={item.label}
              to={item.to}
              className={className}
              style={defaultStyle}
            >
              {content}
            </Link>
          ) : (
            <button
              key={item.label}
              type="button"
              className={className}
              style={defaultStyle}
            >
              {content}
            </button>
          );
        })}
      </div>
    </div>
  );
};
