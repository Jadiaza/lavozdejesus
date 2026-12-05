import { useAppTheme } from "@/features/theme/AppThemeSync";
import { cn } from "@/lib/utils";

export const AdvientoSparkle = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={cn("text-[#F6DC8C]", className)}
  >
    <path
      d="M12 2L13.9 9.1L21 11L13.9 12.9L12 20L10.1 12.9L3 11L10.1 9.1L12 2Z"
      fill="currentColor"
    />
  </svg>
);

export const AdvientoSprig = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 120 22"
    fill="none"
    aria-hidden="true"
    className={cn("text-[#E6C260]", className)}
  >
    <path
      d="M12 11C38 11 82 11 108 11"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
    />
    <path
      d="M28 11C25 7 21 5 17 5C19 8 23 10 28 11ZM28 11C24 14 20 16 16 17C19 14 23 12 28 11ZM46 11C43 6 39 4 34 4C37 8 41 10 46 11ZM46 11C42 15 38 17 33 18C37 14 41 12 46 11ZM64 11C61 6 57 4 52 4C55 8 59 10 64 11ZM64 11C60 15 56 17 51 18C55 14 59 12 64 11ZM82 11C79 6 75 4 70 4C73 8 77 10 82 11ZM82 11C78 15 74 17 69 18C73 14 77 12 82 11ZM97 11C95 7 92 5 88 5C90 8 93 10 97 11ZM97 11C94 14 91 16 87 17C90 14 93 12 97 11Z"
      fill="currentColor"
      opacity="0.88"
    />
  </svg>
);

export const AdvientoBanner = ({ className }: { className?: string }) => {
  const { assets } = useAppTheme();

  return (
    <aside
      aria-label="Tiempo de Adviento"
      className={cn(
        "lvj-adviento-banner relative overflow-hidden rounded-2xl",
        className,
      )}
    >
      {/*
        En movil (<768 px) el farol se ancla a la izquierda con altura
        completa y ancho intrinseco (mismo aspecto que el asset): asi se
        muestra completo, sin recortes verticales, y la mascara funde su
        borde derecho con el degradado. En tablet/escritorio se conserva
        exactamente el comportamiento original (object-cover a todo el
        ancho) para no alterar la presentacion aprobada.
      */}
      <img
        src={assets.bannerImage}
        alt="Farol iluminado de Adviento"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-left max-md:right-auto max-md:bottom-auto max-md:w-auto max-md:max-w-none max-md:[-webkit-mask-image:linear-gradient(to_right,#000_0%,#000_58%,transparent_100%)] max-md:[mask-image:linear-gradient(to_right,#000_0%,#000_58%,transparent_100%)]"
        loading="lazy"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(24,7,41,0.08)_0%,rgba(34,11,58,0.68)_30%,rgba(33,10,57,0.92)_56%,rgba(31,9,53,0.95)_100%)]"
      />

      {/*
        En telefonos muy estrechos (< 360 px) el mensaje pasa debajo del
        titulo para no comprimir el texto; desde 360 px se conserva la
        composicion de tres bloques ya aprobada.
      */}
      <div className="relative z-10 grid min-h-[96px] grid-cols-[minmax(60px,24%)_minmax(0,1fr)] items-center gap-x-2 gap-y-1 px-3 py-3 min-[360px]:min-h-[112px] min-[360px]:grid-cols-[minmax(88px,28%)_minmax(0,1.25fr)_1px_minmax(0,1fr)] min-[360px]:gap-2.5 sm:min-h-[126px] sm:grid-cols-[minmax(120px,30%)_minmax(0,1.15fr)_1px_minmax(0,1fr)] sm:gap-4 sm:px-5">
        <div aria-hidden="true" className="row-span-2 min-[360px]:row-span-1" />

        <div className="min-w-0 text-center">
          <div className="text-[8.5px] font-bold uppercase tracking-[0.22em] text-[#F2D27A] min-[360px]:text-[9px] sm:text-[10px]">
            Tiempo de
          </div>
          <div className="lvj-adviento-script mt-0.5 text-[1.7rem] leading-[0.92] text-white drop-shadow-[0_2px_10px_rgba(240,207,123,0.35)] min-[360px]:text-[1.95rem] sm:text-[2.35rem]">
            Adviento
          </div>
          <AdvientoSprig className="mx-auto mt-1 h-3 w-20 min-[360px]:h-3.5 min-[360px]:w-24 sm:w-28" />
        </div>

        <div className="hidden h-16 w-px bg-[#E6C260]/35 min-[360px]:block" aria-hidden="true" />

        <p className="min-w-0 text-center font-serif text-[11px] italic leading-[1.25] text-[#F5ECFF] min-[360px]:text-left min-[360px]:text-[12px] min-[360px]:leading-[1.3] sm:text-sm">
          Preparemos el coraz&oacute;n para recibir al Se&ntilde;or.
        </p>
      </div>
    </aside>
  );
};
