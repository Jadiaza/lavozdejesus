import { BookOpen, ChevronRight } from "lucide-react";
import bible from "@/assets/bible.jpg";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getTodayLectio } from "@/services/sheetsService";
import { useAppTheme } from "@/features/theme/AppThemeSync";

interface GospelCardProps {
  palabraHoy?: string;
  onRead?: () => void;
  readHref?: string;
  className?: string;
  compact?: boolean;
}

const splitPalabraForDisplay = (value: string) => {
  const trimmed = value.trim();
  const match = trimmed.match(/^(«[^»]+»|“[^”]+”|"[^"]+")\s+(.+)$/);

  if (!match) {
    return {
      frase: trimmed,
      referencia: "",
    };
  }

  return {
    frase: match[1],
    referencia: match[2].trim(),
  };
};

export const GospelCard = ({
  palabraHoy,
  onRead,
  readHref = "/lecturas-del-dia",
  className = "",
  compact = false,
}: GospelCardProps) => {
  const { isAdviento, isNavidad } = useAppTheme();
  const [lectioPhrase, setLectioPhrase] = useState("");
  const [lectioReference, setLectioReference] = useState("");
  const [loading, setLoading] = useState(!palabraHoy);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (palabraHoy) {
      setLoading(false);
      return;
    }

    let mounted = true;

    const loadLiturgia = async () => {
      try {
        const data = await getTodayLectio();
        if (!mounted) return;

        if (data?.frase_destacada) {
          setLectioPhrase(data.frase_destacada);
          setLectioReference(data.cita_destacada);
          setError(false);
        } else {
          setLectioPhrase("");
          setLectioReference("");
          setError(true);
        }
      } catch {
        if (mounted) setError(true);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadLiturgia();

    return () => {
      mounted = false;
    };
  }, [palabraHoy]);

  const palabraHoyActual =
    palabraHoy ||
    lectioPhrase ||
    (loading
      ? "Cargando palabra..."
      : error
        ? "La Palabra para hoy estara disponible pronto."
        : "La Palabra para hoy estara disponible pronto.");
  const palabraDisplay = splitPalabraForDisplay(palabraHoyActual);
  const referencia = palabraDisplay.referencia || lectioReference;
  const actionClassName =
    "shrink-0 inline-flex items-center gap-1 gold-border rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-gold hover:bg-gold/10 transition";

  if (compact) {
    const compactActionClass =
      "shrink-0 inline-flex items-center gap-1 rounded-full border border-[#E6C260]/60 bg-black/30 px-3 py-1 text-[11px] font-semibold text-[#F0C955] transition hover:bg-[#E6C260]/15";

    return (
      <article
        className={`relative flex flex-col justify-between overflow-hidden rounded-2xl p-5 ${
          isNavidad
            ? "border border-[#E8BC55]/48 bg-[#09264A]/90 shadow-[0_14px_34px_rgba(3,10,24,0.52)]"
            : isAdviento
              ? "border border-[#E2BB5E]/45 bg-[#260D42]/85 shadow-[0_14px_34px_rgba(10,3,20,0.45)]"
              : "border border-[#D4AF37]/25 bg-[#09162B]/90 shadow-[0_16px_40px_rgba(2,6,18,0.55)]"
        } ${className}`}
      >
        <div className="absolute inset-0">
          <img
            src={bible}
            alt=""
            className="h-full w-full object-cover object-right opacity-80"
          />
          <div
            className={
              isNavidad
                ? "absolute inset-0 bg-[linear-gradient(90deg,rgba(6,21,44,0.95)_0%,rgba(9,38,74,0.78)_52%,rgba(6,21,44,0.28)_100%)]"
                : isAdviento
                  ? "absolute inset-0 bg-[linear-gradient(90deg,rgba(27,8,46,0.95)_0%,rgba(43,16,71,0.78)_52%,rgba(27,8,46,0.28)_100%)]"
                  : "absolute inset-0 bg-[linear-gradient(90deg,rgba(7,16,34,0.95)_0%,rgba(7,16,34,0.8)_50%,rgba(7,16,34,0.26)_100%)]"
            }
          />
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 shrink-0 text-[#F0C955]" />
            <span className="text-sm font-bold text-[#F0C955]">
              Palabra para Hoy
            </span>
          </div>

          <p className="mt-3 line-clamp-3 text-left text-xs italic leading-relaxed text-white/90">
            {palabraDisplay.frase}
          </p>
        </div>

        <div className="relative z-10 mt-4 flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#F0C955]">
            {referencia || "Evangelio"}
          </span>
          {onRead ? (
            <button onClick={onRead} className={compactActionClass}>
              Leer reflexión
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <Link to={readHref} className={compactActionClass}>
              Leer reflexión
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </article>
    );
  }

  return (
    <article
      className={`relative overflow-hidden rounded-2xl ${
        isNavidad
          ? "border border-[#E8BC55]/52 bg-[#09264A] shadow-[0_14px_34px_rgba(3,10,24,0.55)]"
          : isAdviento
            ? "border border-[#E2BB5E]/48 bg-[#280E42] shadow-[0_14px_34px_rgba(10,3,20,0.5)]"
            : "gold-border bg-card shadow-deep"
      } ${className}`}
    >
      <div className="absolute inset-0">
        <img
          src={bible}
          alt=""
          className="h-full w-full scale-[0.92] object-cover object-center"
        />

        <div
          className={
            isNavidad
              ? "absolute inset-0 bg-[linear-gradient(90deg,rgba(6,21,44,0.9)_0%,rgba(9,38,74,0.74)_50%,rgba(6,21,44,0.44)_100%)]"
              : isAdviento
                ? "absolute inset-0 bg-[linear-gradient(90deg,rgba(27,8,46,0.86)_0%,rgba(43,16,71,0.72)_50%,rgba(33,10,57,0.52)_100%)]"
                : "absolute inset-0 bg-[linear-gradient(90deg,rgba(5,5,5,0.64)_0%,rgba(5,5,5,0.50)_45%,rgba(5,5,5,0.32)_72%,rgba(5,5,5,0.18)_100%)]"
          }
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-background/42 to-transparent" />
      </div>

      <div className="relative flex h-full flex-col px-5 py-5">
        <div className="mb-4 flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-gold shrink-0" />

          <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">
            Palabra para Hoy
          </span>
        </div>

        <div className="mx-auto flex flex-1 max-w-[22rem] flex-col justify-center">
          <p className="text-center text-[15px] font-semibold leading-snug text-foreground sm:text-base [text-shadow:0_2px_10px_rgba(0,0,0,0.95)]">
            {palabraDisplay.frase}
          </p>

          {referencia && (
            <p className="mt-3 text-left text-sm font-semibold leading-tight text-gold [text-shadow:0_2px_10px_rgba(0,0,0,0.9)]">
              {referencia}
            </p>
          )}
        </div>

        <div className="mt-4 flex justify-end">
          {onRead ? (
            <button onClick={onRead} className={actionClassName}>
              Leer Reflexion
              <ChevronRight className="h-3 w-3" />
            </button>
          ) : (
            <Link to={readHref} className={actionClassName}>
              Leer Reflexion
              <ChevronRight className="h-3 w-3" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
};
