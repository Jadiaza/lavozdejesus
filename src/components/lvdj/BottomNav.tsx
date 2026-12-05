/*
==============================================================================
PROYECTO: LA VOZ DE JESUS - PWA RADIO CATOLICA
COMPONENTE: BottomNav.tsx
VERSION: 1.5.0

DESCRIPCION:
Menu inferior fijo para la navegacion principal en dispositivos moviles.
==============================================================================
*/

import {
  BookOpen,
  CalendarRange,
  Church,
  HandHeart,
  Headphones,
  Home,
  MoreHorizontal,
  Radio,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAppTheme } from "@/features/theme/AppThemeSync";

const defaultItems = [
  { icon: Home, label: "Inicio", displayLabel: "Inicio", to: "/" },
  { icon: Radio, label: "Radio", displayLabel: "Radio", to: "/radio" },
  { icon: HandHeart, label: "Oracion", displayLabel: "Oraci\u00f3n", to: "/oraciones" },
  { icon: CalendarRange, label: "Programas", displayLabel: "Programas", to: "/programacion" },
  { icon: MoreHorizontal, label: "Mas", displayLabel: "M\u00e1s", to: "/mas" },
];

const capillaItems = [
  { icon: Home, label: "Inicio", displayLabel: "Inicio", to: "/" },
  { icon: Radio, label: "Radio", displayLabel: "Radio", to: "/radio" },
  { icon: Church, label: "Capilla", displayLabel: "Capilla", to: "/capilla" },
  { icon: BookOpen, label: "Biblia", displayLabel: "Biblia", to: "/biblia" },
  { icon: MoreHorizontal, label: "Mas", displayLabel: "M\u00e1s", to: "/mas" },
];

const podcastItems = [
  { icon: Home, label: "Inicio", displayLabel: "Inicio", to: "/" },
  { icon: Radio, label: "Radio", displayLabel: "Radio", to: "/radio" },
  { icon: Church, label: "Capilla", displayLabel: "Capilla", to: "/capilla" },
  { icon: Headphones, label: "Podcast", displayLabel: "Podcast", to: "/podcast" },
  { icon: MoreHorizontal, label: "Mas", displayLabel: "M\u00e1s", to: "/mas" },
];

export const BottomNav = ({
  activeLabel = "Inicio",
}: {
  activeLabel?: string;
}) => {
  const { isAdviento } = useAppTheme();
  const usesCapillaNav = activeLabel === "Capilla" || activeLabel === "Biblia";
  const items = activeLabel === "Podcast"
    ? podcastItems
    : usesCapillaNav
      ? capillaItems
      : defaultItems;

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-[9998] w-full max-w-full overflow-x-hidden xl:hidden"
    >
      <div
        className={`mx-auto w-full max-w-[430px] ${
          isAdviento
            ? "max-md:px-3 max-md:pb-[max(0.5rem,env(safe-area-inset-bottom))]"
            : ""
        }`}
      >
        <div
          className={
            isAdviento
              ? "lvj-adviento-nav px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl max-md:rounded-[20px] max-md:border max-md:border-[#E0BA5C]/45 max-md:pb-2.5 max-md:!shadow-[0_10px_30px_rgba(8,2,16,0.55)]"
              : "border-t px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl"
          }
          style={
            isAdviento
              ? undefined
              : {
                  backgroundColor: "color-mix(in srgb, var(--lvj-nav-bg) 92%, transparent)",
                  borderColor: "var(--lvj-nav-border)",
                }
          }
        >
          <div className="flex items-end justify-around">
            {items.map((item) => {
              const active = item.label === activeLabel;

              return (
                <Link
                  key={item.label}
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  onClick={() => {
                    if (item.to === "/" || item.to === "/radio" || item.to === "/podcast") {
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }}
                  className="flex min-w-0 flex-1 flex-col items-center gap-1 px-1 py-1"
                >
                  <item.icon
                    className={`h-5 w-5 ${
                      isAdviento
                        ? `max-md:h-[22px] max-md:w-[22px] ${
                            active ? "text-[#F0CF7B]" : "text-white"
                          }`
                        : active
                          ? "text-[var(--lvj-nav-icon-active)]"
                          : "text-[var(--lvj-nav-icon-inactive)]"
                    }`}
                    strokeWidth={active ? 2.1 : 1.7}
                  />
                  <span
                    className={`text-[10px] ${
                      isAdviento
                        ? `max-md:text-[10.5px] ${
                            active
                              ? "font-semibold text-[#F0CF7B]"
                              : "font-medium text-white/95"
                          }`
                        : active
                          ? "font-medium text-[var(--lvj-nav-text-active)]"
                          : "text-[var(--lvj-nav-text-inactive)]"
                    }`}
                  >
                    {isAdviento ? item.displayLabel : item.label}
                  </span>
                  {active && (
                    <span
                      className={`h-0.5 w-6 rounded-full ${
                        isAdviento
                          ? "max-md:h-[3px] max-md:w-7 bg-[#F0CF7B]"
                          : "bg-[var(--lvj-nav-indicator)]"
                      }`}
                    />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
};
