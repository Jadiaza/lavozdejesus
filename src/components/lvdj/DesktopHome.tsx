/*
==============================================================================
PROYECTO: LA VOZ DE JESUS - PWA RADIO CATOLICA
COMPONENTE: DesktopHome.tsx
VERSION: 2.0.0

DESCRIPCION:
Pantalla principal adaptativa para Tablet (md), PC (lg/xl) y TV (2xl),
manteniendo intacta la experiencia movil en MobileHome.tsx.
==============================================================================
*/

import {
  Bell,
  BookHeart,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Church,
  Cross,
  Flame,
  GraduationCap,
  HandHeart,
  Headphones,
  Home,
  Maximize2,
  Menu,
  Mic,
  Pause,
  Play,
  Radio as RadioIcon,
  Repeat,
  Search,
  Settings,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  User2,
  Volume2,
  X,
} from "lucide-react";
import { FormEvent, useContext, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Logo } from "./Logo";
import { GospelCard } from "./GospelCard";
import { AdvientoSparkle } from "./AdvientoOrnaments";
import { useAppTheme } from "@/features/theme/AppThemeSync";
import { RadioPlayerContext } from "@/context/RadioPlayerCore";
import monstranceHero from "@/assets/monstrance-hero.jpg";
import bibleImg from "@/assets/bible.jpg";
import cathedralBg from "@/assets/cathedral-bg.jpg";
import rosaryImg from "@/assets/rosary.jpg";
import liturgyHoursImg from "@/assets/liturgy-hours-hero.webp";
import microphoneImg from "@/assets/microphone.jpg";
import {
  ProgramacionRadio,
  SantoDelDia,
  getPublishedProgramacion,
  getTodaySantoDelDia,
} from "@/services/sheetsService";
import {
  formatTime,
  getTodayPrograms,
  isProgramLive,
} from "@/utils/programacion";

const sidebarLinks = [
  { label: "Inicio", to: "/", icon: Home, active: true, tvOnly: false },
  { label: "Capilla Virtual", to: "/capilla", icon: Church, active: false, tvOnly: true },
  { label: "Biblia", to: "/biblia", icon: BookOpen, active: false, tvOnly: false },
  { label: "Liturgia", to: "/lecturas-del-dia", icon: Cross, active: false, tvOnly: false },
  { label: "Rosario", to: "/rosario", icon: Sparkles, active: false, tvOnly: false },
  { label: "Oraciones", to: "/oraciones", icon: HandHeart, active: false, tvOnly: false },
  { label: "Devociones", to: "/oraciones/devociones", icon: Flame, active: false, tvOnly: false },
  { label: "Podcast", to: "/podcast", icon: Headphones, active: false, tvOnly: false },
  { label: "Radio en Vivo", to: "/radio", icon: RadioIcon, active: false, tvOnly: true },
  { label: "Formación", to: "/formacion", icon: GraduationCap, active: false, tvOnly: false },
];

const tabletStripItems = [
  { label: "Palabra\ndel Día", to: "/lecturas-del-dia", icon: BookOpen, highlighted: true },
  { label: "Biblia", to: "/biblia", icon: BookHeart, highlighted: false },
  { label: "Liturgia", to: "/oraciones/liturgia", icon: Cross, highlighted: false },
  { label: "Rosario", to: "/rosario", icon: Sparkles, highlighted: false },
  { label: "Oraciones", to: "/oraciones", icon: HandHeart, highlighted: false },
  { label: "Devociones", to: "/oraciones/devociones", icon: Flame, highlighted: false },
  { label: "Podcast", to: "/podcast", icon: Headphones, highlighted: false },
];

const tvCategoryCards = [
  { label: "Biblia", subtitle: "Lee, medita y ora", to: "/biblia", image: bibleImg, icon: BookOpen },
  { label: "Liturgia", subtitle: "La Iglesia en oración", to: "/lecturas-del-dia", image: cathedralBg, icon: Cross },
  { label: "Rosario", subtitle: "Con María, a Jesús", to: "/rosario", image: rosaryImg, icon: Sparkles },
  { label: "Oraciones", subtitle: "En todo momento", to: "/oraciones", image: liturgyHoursImg, icon: HandHeart },
  { label: "Devociones", subtitle: "Camino de santidad", to: "/oraciones/devociones", image: cathedralBg, icon: BookHeart },
  { label: "Podcast", subtitle: "Fe que se escucha", to: "/podcast", image: microphoneImg, icon: Mic },
];

const fallbackSchedule: ProgramacionRadio[] = [
  {
    id: "angelus",
    dia_semana: "diario",
    hora_inicio: "12:00",
    hora_fin: "12:30",
    programa: "Ángelus",
    descripcion: "",
    imagen_url: "",
    estado: "publicado",
  },
  {
    id: "misericordia",
    dia_semana: "diario",
    hora_inicio: "15:00",
    hora_fin: "16:00",
    programa: "Coronilla a la Divina Misericordia",
    descripcion: "",
    imagen_url: "",
    estado: "publicado",
  },
  {
    id: "franja-musical",
    dia_semana: "diario",
    hora_inicio: "16:00",
    hora_fin: "17:00",
    programa: "Franja Musical",
    descripcion: "",
    imagen_url: "",
    estado: "publicado",
  },
  {
    id: "rosario-espiritu",
    dia_semana: "diario",
    hora_inicio: "17:00",
    hora_fin: "17:30",
    programa: "Rosario al Espíritu Santo",
    descripcion: "",
    imagen_url: "",
    estado: "publicado",
  },
  {
    id: "lectio-divina",
    dia_semana: "diario",
    hora_inicio: "18:00",
    hora_fin: "19:00",
    programa: "Lectio Divina",
    descripcion: "",
    imagen_url: "",
    estado: "publicado",
  },
];

export const DesktopHome = () => {
  const { isAdviento, isNavidad, assets, bibleText, bibleReference } = useAppTheme();
  const radio = useContext(RadioPlayerContext);
  const navigate = useNavigate();

  const [programacion, setProgramacion] = useState<ProgramacionRadio[]>([]);
  const [santoHoy, setSantoHoy] = useState<SantoDelDia | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [searchQuery, setSearchQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [navidadSlide, setNavidadSlide] = useState(0);
  const navidadSlides = assets.carouselImages.length ? assets.carouselImages : [assets.heroImage];

  useEffect(() => {
    setNavidadSlide(0);
  }, [navidadSlides.length]);

  useEffect(() => {
    if (!isNavidad || navidadSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setNavidadSlide((prev) => (prev + 1) % navidadSlides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isNavidad, navidadSlides.length]);

  useEffect(() => {
    let mounted = true;

    getPublishedProgramacion()
      .then((data) => {
        if (mounted) setProgramacion(data);
      })
      .catch(() => {
        if (mounted) setProgramacion([]);
      });

    getTodaySantoDelDia()
      .then((santo) => {
        if (mounted) setSantoHoy(santo);
      })
      .catch(() => {
        if (mounted) setSantoHoy(null);
      });

    const timer = window.setInterval(() => setNow(new Date()), 60_000);

    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        const input = document.getElementById("lvj-desktop-search");
        input?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const todaySchedule = useMemo(() => {
    const source = programacion.length ? programacion : fallbackSchedule;
    return getTodayPrograms(source, now);
  }, [now, programacion]);

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    const clean = searchQuery.trim();
    navigate(clean ? `/biblia/buscar?q=${encodeURIComponent(clean)}` : "/biblia/buscar");
  };

  const formattedTime = now.toLocaleTimeString("es-CO", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  const formattedDate = now.toLocaleDateString("es-CO", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const surfaceCardClass = isNavidad
    ? "border border-[#E8BC55]/45 bg-[#102F55]/85 shadow-[0_14px_34px_rgba(3,10,24,0.5)]"
    : isAdviento
      ? "border border-[#E2BB5E]/45 bg-[#260D42]/80 shadow-[0_14px_34px_rgba(10,3,20,0.45)]"
      : "border border-[#D4AF37]/22 bg-[#09162B]/85 shadow-[0_16px_40px_rgba(2,6,18,0.55)]";

  const sidebarBgClass = isNavidad
    ? "border-r border-[#E8BC55]/25 bg-[linear-gradient(180deg,#09264A_0%,#06152C_70%,#06152C_100%)]"
    : isAdviento
      ? "border-r border-[#E2BB5E]/25 bg-[#160626]/95"
      : "border-r border-[#D4AF37]/20 bg-[linear-gradient(180deg,#08152B_0%,#050E1E_65%,#061124_100%)]";

  const activePillClass = isNavidad
    ? "bg-gradient-to-r from-[#FFD978] via-[#E8BC55] to-[#C89422] text-[#06152C] font-bold shadow-[0_8px_22px_rgba(232,188,85,0.32)]"
    : isAdviento
      ? "bg-gradient-to-r from-[#E6C260] to-[#C89B32] text-[#1B092E] font-bold shadow-[0_6px_20px_rgba(230,194,96,0.3)]"
      : "bg-gradient-to-r from-[#F4CD55] via-[#E5B83B] to-[#C89422] text-[#081021] font-bold shadow-[0_8px_22px_rgba(212,175,55,0.32)]";

  const radioStatusLabel =
    radio?.status === "connecting"
      ? "Conectando..."
      : radio?.status === "error"
        ? "Reconectando"
        : "En vivo";

  const radioTitle =
    radio?.title && radio.title !== radio.defaultTitle
      ? radio.title
      : "La Voz de Jesús - Radio Católica";

  return (
    <div
      className={`${
        isNavidad
          ? "lvj-navidad-page"
          : isAdviento
            ? "lvj-adviento-page"
            : "bg-[#040B18] text-[#F8F5EA]"
      } flex min-h-screen overflow-x-hidden`}
    >
      {/* Sidebar fijo para PC (lg/xl) y TV (2xl) */}
      <aside
        className={`${sidebarBgClass} relative hidden w-[230px] shrink-0 flex-col justify-between overflow-hidden px-4 py-5 lg:flex xl:w-[248px]`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 248 96"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="lvj-sidebar-wave" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F4CD55" stopOpacity="0.65" />
              <stop offset="55%" stopColor="#D4A024" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#D4A024" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0,96 L0,46 Q95,90 248,68 L248,96 Z"
            fill="url(#lvj-sidebar-wave)"
          />
          <path
            d="M0,48 Q98,92 248,69"
            fill="none"
            stroke="#F4CD55"
            strokeWidth="1.5"
            strokeOpacity="0.7"
          />
        </svg>
        <div className="relative z-10">
          <Link to="/" className="flex flex-col items-center px-2 pb-5 pt-1 text-center">
            {(isAdviento || isNavidad) && assets.logoImage ? (
              <img
                src={assets.logoImage}
                alt="La Voz de Jesús"
                className="h-12 w-12 shrink-0 rounded-full object-contain"
              />
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 64 52"
                className="h-12 w-14 drop-shadow-[0_0_16px_rgba(240,201,85,0.55)]"
              >
                <defs>
                  <linearGradient id="lvj-brand-gold" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#FFF2B2" />
                    <stop offset="50%" stopColor="#F0C955" />
                    <stop offset="100%" stopColor="#C9921F" />
                  </linearGradient>
                </defs>
                {/* Cruz radiante */}
                <path
                  d="M32 3 L32 28 M23 12 L41 12"
                  stroke="url(#lvj-brand-gold)"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                {/* Rayos */}
                <path
                  d="M20 7 L26 15 M44 7 L38 15 M15 19 L24 22 M49 19 L40 22"
                  stroke="#F0C955"
                  strokeWidth="1.2"
                  strokeOpacity="0.65"
                  strokeLinecap="round"
                />
                {/* Biblia abierta */}
                <path
                  d="M11 32 Q21 27 32 33 Q43 27 53 32 L53 45 Q43 40 32 45 Q21 40 11 45 Z"
                  fill="rgba(240,201,85,0.16)"
                  stroke="url(#lvj-brand-gold)"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M32 33 L32 45 M16 36 Q23 33 29 36 M35 36 Q41 33 48 36 M16 40 Q23 37 29 40 M35 40 Q41 37 48 40"
                  fill="none"
                  stroke="#F0C955"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
            )}
            <div className="mt-1.5 min-w-0">
              <div className="truncate font-display text-lg font-bold tracking-wider text-white">
                <span className="text-[#F0C955]">LVJ</span>PRAYER
              </div>
              <div className="mt-0.5 truncate text-[10px] font-medium tracking-wide text-white/60">
                Oración · Palabra · Formación
              </div>
            </div>
          </Link>

          <nav className="space-y-1" aria-label="Navegación lateral">
            {sidebarLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`${
                    item.tvOnly ? "hidden 2xl:flex" : "flex"
                  } items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition ${
                    item.active
                      ? activePillClass
                      : "font-medium text-white/80 hover:bg-white/[0.06] hover:text-[#F0CF7B]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="relative z-10 space-y-1 border-t border-white/10 pt-4">
          <Link
            to="/acceso"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/80 transition hover:bg-white/[0.06] hover:text-[#F0CF7B]"
          >
            <User2 className="h-4 w-4 shrink-0" />
            <span>Mi cuenta</span>
          </Link>
          <Link
            to="/configuraciones"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/80 transition hover:bg-white/[0.06] hover:text-[#F0CF7B]"
          >
            <Settings className="h-4 w-4 shrink-0" />
            <span className="2xl:hidden">Ajustes</span>
            <span className="hidden 2xl:inline">Configuración</span>
          </Link>
        </div>
      </aside>

      {/* Drawer lateral para Tablet (< lg) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className={`${sidebarBgClass} relative z-10 flex h-full w-72 flex-col justify-between px-4 py-5`}>
            <div>
              <div className="flex items-center justify-between px-2 pb-6">
                <div className="flex items-center gap-2.5">
                  <Logo size="sm" />
                  <span className="font-display text-lg font-bold text-white">LVJPRAYER</span>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-lg p-1.5 text-white/75 hover:bg-white/10"
                  aria-label="Cerrar menú"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="space-y-1">
                {sidebarLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      to={item.to}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition ${
                        item.active
                          ? activePillClass
                          : "font-medium text-white/85 hover:bg-white/[0.06]"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
            <div className="space-y-1 border-t border-white/10 pt-4">
              <Link
                to="/acceso"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/85 hover:bg-white/[0.06]"
              >
                <User2 className="h-4 w-4" />
                <span>Mi cuenta</span>
              </Link>
              <Link
                to="/configuraciones"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/85 hover:bg-white/[0.06]"
              >
                <Settings className="h-4 w-4" />
                <span>Configuración</span>
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Columna principal (Tablet, PC y TV) */}
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div className="w-full flex-1 px-4 pb-4 pt-3 md:px-6 lg:px-7">
          {/* Cabecera Tablet (< lg) */}
          <header className="mb-4 flex items-center justify-between lg:hidden">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] text-white"
                aria-label="Abrir menú"
              >
                <Menu className="h-5 w-5" />
              </button>
              <Link to="/" className="flex items-center gap-2.5">
                {(isAdviento || isNavidad) && assets.logoImage ? (
                  <img
                    src={assets.logoImage}
                    alt="La Voz de Jesús"
                    className="h-9 w-9 rounded-full object-contain"
                  />
                ) : (
                  <Logo size="sm" />
                )}
                <div>
                  <div className="font-display text-lg font-bold leading-none text-white">
                    LVJ<span className="text-[#E6C260]">PRAYER</span>
                  </div>
                  <div className="mt-0.5 text-[10px] text-white/65">
                    Oración · Palabra · Formación
                  </div>
                </div>
              </Link>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                to="/biblia/buscar"
                aria-label="Buscar en la app"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white/85"
              >
                <Search className="h-4 w-4" />
              </Link>
              <Link
                to="/oraciones/recordatorios"
                aria-label="Recordatorios"
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white/85"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-red-500" />
              </Link>
              <Link
                to="/acceso"
                aria-label="Mi cuenta"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E6C260]/40 bg-white/10 text-white"
              >
                <User2 className="h-4 w-4" />
              </Link>
            </div>
          </header>

          {/* Cabecera PC / TV (>= lg) */}
          <header className="mb-4 hidden items-center justify-between gap-4 border-b border-white/[0.07] pb-3.5 lg:flex">
            <div>
              <h2 className="font-sans text-lg font-bold tracking-tight text-white xl:text-xl">
                ¡Bienvenido a LVJPRAYER!
              </h2>
              <p className="text-xs text-white/65">
                Un espacio para orar, escuchar la Palabra y fortalecer tu fe.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden text-right 2xl:block">
                <div className="text-sm font-semibold text-white">{formattedTime}</div>
                <div className="text-[11px] capitalize text-white/60">{formattedDate}</div>
              </div>

              <form onSubmit={handleSearchSubmit} className="relative hidden sm:block">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
                <input
                  id="lvj-desktop-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar en la app..."
                  className="h-10 w-64 rounded-full border border-white/15 bg-white/[0.06] pl-9 pr-14 text-xs text-white placeholder:text-white/45 focus:border-[#E6C260]/60 focus:outline-none xl:w-72"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-white/15 px-1.5 py-0.5 text-[10px] text-white/50">
                  Ctrl + K
                </span>
              </form>

              <Link
                to="/oraciones/recordatorios"
                aria-label="Recordatorios"
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/85 transition hover:border-[#E6C260]/50"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-red-500" />
              </Link>
              <Link
                to="/acceso"
                aria-label="Mi cuenta"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E6C260]/45 bg-white/10 text-white transition hover:bg-white/15"
              >
                <User2 className="h-4 w-4" />
              </Link>
            </div>
          </header>

          {/* Hero principal (Tablet, PC y TV) */}
          <section
            className={`relative overflow-hidden rounded-2xl border ${
              isNavidad
                ? "border-[#E8BC55]/50"
                : isAdviento
                  ? "border-[#E2BB5E]/45"
                  : "border-[#D4AF37]/25"
            } shadow-[0_20px_50px_rgba(2,6,18,0.65)]`}
          >
            <img
              src={
                isNavidad
                  ? navidadSlides[navidadSlide % navidadSlides.length] || assets.heroImage
                  : isAdviento
                    ? assets.heroImage
                    : monstranceHero
              }
              alt={
                isNavidad
                  ? "Nacimiento de Jesús y Estrella de Belén"
                  : isAdviento
                    ? "Corona de Adviento y Nacimiento de Jesús"
                    : "Santísimo Sacramento"
              }
              className={`absolute inset-0 h-full w-full object-cover ${
                isNavidad ? "object-left" : "object-right"
              }`}
            />
            <div
              className={`absolute inset-0 ${
                isNavidad
                  ? "bg-[linear-gradient(270deg,rgba(6,21,44,0.82)_0%,rgba(9,38,74,0.46)_44%,rgba(6,21,44,0.12)_100%)]"
                  : isAdviento
                    ? "bg-[linear-gradient(90deg,rgba(24,7,42,0.94)_0%,rgba(34,11,58,0.74)_44%,rgba(24,7,42,0.22)_100%)]"
                    : "bg-[linear-gradient(90deg,rgba(4,10,24,0.96)_0%,rgba(7,18,40,0.74)_42%,rgba(4,10,24,0.12)_100%)]"
              }`}
            />

            <div
              className={`relative z-10 flex min-h-[250px] items-center px-6 py-8 md:min-h-[270px] md:px-9 xl:min-h-[300px] 2xl:min-h-[330px] ${
                isNavidad ? "justify-end" : ""
              }`}
            >
              {isNavidad ? (
                <div className="ml-auto flex w-full max-w-[420px] flex-col items-center pr-1 text-center md:pr-2 xl:max-w-[460px] xl:pr-4">
                  <div className="relative inline-block">
                    <AdvientoSparkle className="absolute -right-5 -top-1.5 h-4 w-4" />
                    <span className="block text-[11px] font-bold uppercase tracking-[0.28em] text-[#FFD978]">
                      Solemnidad de la Natividad
                    </span>
                    <h1 className="lvj-navidad-script mt-1 text-5xl leading-[0.92] text-[#FFD978] xl:text-6xl">
                      Navidad
                    </h1>
                  </div>
                  <p className="mt-3 max-w-md font-display text-base leading-relaxed text-[#D9E2F0] md:text-[17px]">
                    &laquo;{bibleText || "El Verbo se hizo carne y habitó entre nosotros"}&raquo;{" "}
                    <span className="font-semibold text-[#FFD978]">
                      ({bibleReference || "Jn 1,14"})
                    </span>
                  </p>
                  <Link
                    to="/capilla"
                    className="mt-5 inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#FFD978] to-[#E8BC55] px-5 py-2.5 text-xs font-extrabold text-[#06152C] shadow-[0_10px_28px_rgba(232,188,85,0.35)] transition hover:scale-[1.02] md:text-sm"
                  >
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#06152C] text-[#FFD978]">
                      <Play className="ml-0.5 h-3 w-3 fill-current" />
                    </span>
                    Entrar a la Capilla Virtual
                  </Link>
                </div>
              ) : isAdviento ? (
                <div className="max-w-[520px]">
                  <div className="relative inline-block">
                    <AdvientoSparkle className="absolute -right-5 -top-1.5 h-4 w-4" />
                    <span className="block text-[11px] font-bold uppercase tracking-[0.28em] text-[#F2D27A]">
                      Tiempo de Adviento
                    </span>
                    <h1 className="lvj-adviento-script mt-1 text-5xl leading-[0.92] text-white xl:text-6xl">
                      Adviento
                    </h1>
                  </div>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-white/88 md:text-[15px]">
                    Tiempo de esperanza, vigilancia y preparación para la venida del Señor.
                    Adora al Santísimo las 24 horas en nuestra Capilla Virtual.
                  </p>
                  <Link
                    to="/capilla"
                    className="mt-5 inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#F3C84B] to-[#D4A024] px-5 py-2.5 text-xs font-extrabold text-[#1B092E] shadow-[0_10px_28px_rgba(230,194,96,0.35)] transition hover:scale-[1.02] md:text-sm"
                  >
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1B092E] text-[#F3C84B]">
                      <Play className="ml-0.5 h-3 w-3 fill-current" />
                    </span>
                    Entrar a la Capilla Virtual
                  </Link>
                </div>
              ) : (
                <div className="max-w-[480px]">
                  <span className="mb-3 block h-0.5 w-14 rounded-full bg-[#F0C955] 2xl:hidden" />
                  <span className="mb-2 hidden text-[10px] font-bold uppercase tracking-[0.26em] text-[#E6C260] 2xl:inline-block">
                    Capilla Virtual
                  </span>
                  <h1 className="font-display text-4xl font-semibold leading-[1.02] text-white md:text-5xl xl:text-[3.35rem]">
                    Adora al
                    <br />
                    <span className="text-[#F0C955]">Santísimo</span>
                  </h1>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-white/80">
                    En nuestra Capilla Virtual puedes orar, adorar y permanecer en la
                    presencia real de Jesús.
                  </p>
                  <Link
                    to="/capilla"
                    className="mt-5 inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#F3C84B] to-[#D4A024] px-5 py-2.5 text-xs font-extrabold text-[#081021] shadow-[0_10px_28px_rgba(212,175,55,0.35)] transition hover:scale-[1.02] md:text-sm"
                  >
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#081021] text-[#F3C84B]">
                      <Play className="ml-0.5 h-3 w-3 fill-current" />
                    </span>
                    Entrar a la Capilla Virtual
                  </Link>
                </div>
              )}
            </div>

            {isNavidad && navidadSlides.length > 1 ? (
              <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2">
                {navidadSlides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setNavidadSlide(idx)}
                    aria-label={`Ver imagen ${idx + 1} de Navidad`}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === navidadSlide ? "w-6 bg-[#FFD978]" : "w-2.5 bg-white/35"
                    }`}
                  />
                ))}
              </div>
            ) : (
              <div className="pointer-events-none absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2">
                <span className="h-1.5 w-6 rounded-full bg-[#F0C955]" />
                <span className="h-1.5 w-2.5 rounded-full bg-white/30" />
                <span className="h-1.5 w-2.5 rounded-full bg-white/30" />
              </div>
            )}
          </section>

          {/* Franja de accesos en Tablet (md - <lg) */}
          <section className="mt-4 grid grid-cols-7 gap-2 lg:hidden">
            {tabletStripItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border px-1.5 py-2.5 text-center transition hover:border-[#E6C260]/60 ${
                    item.highlighted
                      ? "border-[#E6C260]/70 bg-[#E6C260]/12 shadow-[0_0_20px_rgba(230,194,96,0.18)]"
                      : isAdviento
                        ? "border-[#E2BB5E]/35 bg-[#2A1048]/75"
                        : "border-white/12 bg-[#0A182E]/85"
                  }`}
                >
                  <Icon className="h-5 w-5 text-[#F0C955]" strokeWidth={1.75} />
                  <span className="whitespace-pre-line text-[10px] font-semibold leading-tight text-white/90">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </section>

          {/* Fila de 6 tarjetas con foto para TV (2xl) */}
          <section className="mt-4 hidden grid-cols-6 gap-3 2xl:grid">
            {tvCategoryCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.label}
                  to={card.to}
                  className={`group relative flex h-28 flex-col justify-end overflow-hidden rounded-xl border p-3 transition hover:scale-[1.01] ${
                    isAdviento ? "border-[#E2BB5E]/40" : "border-[#D4AF37]/25"
                  }`}
                >
                  <img
                    src={card.image}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div
                    className={`absolute inset-0 ${
                      isAdviento
                        ? "bg-[linear-gradient(180deg,rgba(27,8,46,0.2)_0%,rgba(27,8,46,0.88)_100%)]"
                        : "bg-[linear-gradient(180deg,rgba(4,10,24,0.22)_0%,rgba(4,10,24,0.92)_100%)]"
                    }`}
                  />
                  <div className="relative z-10 flex items-end justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Icon className="h-5 w-5 shrink-0 text-[#F0C955]" />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold text-white">{card.label}</div>
                        <div className="truncate text-[10px] text-white/70">{card.subtitle}</div>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-white/70" />
                  </div>
                </Link>
              );
            })}
          </section>

          {/* Seccion Hoy en LVJPRAYER (Tablet 2 cols, PC 3 cols, TV 3 cols) */}
          <section className="mt-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-4 w-1 rounded-full bg-[#E6C260]" />
                <h2 className="font-sans text-base font-bold text-white">Hoy en LVJPRAYER</h2>
              </div>
              <Link
                to="/lecturas-del-dia"
                className="hidden text-xs font-semibold text-[#F0C955] hover:underline 2xl:inline"
              >
                Ver más &gt;
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
              {/* Palabra para Hoy */}
              <div className="md:col-span-6 lg:col-span-4">
                <GospelCard className="h-full min-h-[195px]" compact />
              </div>

              {/* Santo del Día + Programación de Hoy */}
              <div className="grid grid-cols-1 gap-4 md:col-span-6 lg:col-span-8 lg:grid-cols-12">
                {/* Santo del Día */}
                <article
                  className={`relative flex min-h-[195px] flex-col justify-between overflow-hidden rounded-2xl p-5 lg:col-span-6 ${surfaceCardClass}`}
                >
                  <img
                    src={santoHoy?.imagen_url || cathedralBg}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover object-top opacity-80"
                  />
                  <div
                    className={`absolute inset-0 ${
                      isAdviento
                        ? "bg-[linear-gradient(90deg,rgba(27,8,46,0.95)_0%,rgba(43,16,71,0.78)_48%,rgba(27,8,46,0.22)_100%)]"
                        : "bg-[linear-gradient(90deg,rgba(7,16,34,0.96)_0%,rgba(7,16,34,0.76)_48%,rgba(7,16,34,0.16)_100%)]"
                    }`}
                  />
                  <div className="relative z-10 max-w-[65%]">
                    <div className="flex items-center gap-2 text-sm font-bold text-white">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[#F0C955]/70 text-[#F0C955]">
                        <User2 className="h-3 w-3" />
                      </span>
                      <span>Santo del Día</span>
                    </div>
                    <h3 className="mt-2.5 font-sans text-xl font-bold leading-snug text-white">
                      {santoHoy?.nombre || "Santoral Católico"}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs font-semibold text-[#F0C955]">
                      {santoHoy?.titulo || santoHoy?.frase_destacada || "Descubre la vida y testimonio del santo de hoy."}
                    </p>
                  </div>
                  <div className="relative z-10 mt-4">
                    <Link
                      to="/lecturas-del-dia"
                      className="inline-flex items-center gap-1 rounded-full border border-[#E6C260]/60 bg-black/30 px-3.5 py-1 text-[11px] font-semibold text-[#F0C955] transition hover:bg-[#E6C260]/15"
                    >
                      Conocer más
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>

                {/* Programación de Hoy */}
                <aside
                  className={`flex min-h-[195px] flex-col justify-between rounded-2xl p-5 lg:col-span-6 ${surfaceCardClass}`}
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4 text-[#F0C955]" />
                        <h3 className="font-sans text-sm font-bold text-white">
                          Programación de Hoy
                        </h3>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {todaySchedule.slice(0, 3).map((item) => {
                        const live = isProgramLive(item, now);
                        return (
                          <div
                            key={`${item.id || item.hora_inicio}-${item.programa}`}
                            className="flex items-center gap-3 text-xs"
                          >
                            <span className="w-[70px] shrink-0 rounded-md border border-white/10 bg-white/[0.06] px-2 py-0.5 text-center text-[11px] font-medium text-white/80">
                              {formatTime(item.hora_inicio)}
                            </span>
                            <span
                              className={`min-w-0 flex-1 truncate ${
                                live ? "font-bold text-[#F0C955]" : "font-medium text-white/95"
                              }`}
                            >
                              {item.programa}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <Link
                    to="/programacion"
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#F0C955] hover:underline"
                  >
                    Ver toda la programación
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </aside>
              </div>
            </div>
          </section>
        </div>

        {/* Barra inferior persistente del reproductor de radio */}
        <footer
          className={`sticky bottom-3 z-30 mx-4 mb-3 rounded-2xl border px-4 py-2.5 backdrop-blur-xl md:mx-6 lg:mx-7 ${
            isNavidad
              ? "border-[#E8BC55]/40 bg-[#06152C]/95 shadow-[0_12px_32px_rgba(3,10,24,0.65)]"
              : isAdviento
                ? "border-[#E2BB5E]/35 bg-[#19072B]/95 shadow-[0_12px_32px_rgba(10,3,20,0.6)]"
                : "border-[#D4AF37]/25 bg-[#050E1E]/95 shadow-[0_12px_32px_rgba(2,6,18,0.65)]"
          }`}
        >
          <div className="flex items-center justify-between gap-4">
            <Link to="/radio" className="flex min-w-0 items-center gap-3">
              <Logo size="sm" />
              <div className="min-w-0">
                <div className="truncate text-xs font-bold text-white md:text-sm">
                  {radioTitle}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-white/70">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      radio?.isPlaying ? "bg-emerald-400" : "bg-[#E6C260]"
                    }`}
                  />
                  <span>{radioStatusLabel}</span>
                </div>
              </div>
            </Link>

            <div className="flex items-center gap-3 md:gap-4">
              <Link
                to="/radio"
                aria-label="Ir a Radio"
                className="hidden text-white/60 transition hover:text-white md:block"
              >
                <Shuffle className="h-4 w-4" />
              </Link>
              <Link
                to="/radio"
                aria-label="Programa anterior"
                className="text-white/75 transition hover:text-white"
              >
                <SkipBack className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => void radio?.toggle()}
                aria-label={radio?.isPlaying ? "Pausar radio" : "Reproducir radio"}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#F3C84B] to-[#D4A024] text-[#081021] shadow-[0_4px_18px_rgba(212,175,55,0.4)] transition hover:scale-105 active:scale-95"
              >
                {radio?.isPlaying ? (
                  <Pause className="h-5 w-5 fill-current" />
                ) : (
                  <Play className="ml-0.5 h-5 w-5 fill-current" />
                )}
              </button>
              <Link
                to="/radio"
                aria-label="Siguiente programa"
                className="text-white/75 transition hover:text-white"
              >
                <SkipForward className="h-4 w-4" />
              </Link>
              <Link
                to="/radio"
                aria-label="Repetir"
                className="hidden text-white/60 transition hover:text-white md:block"
              >
                <Repeat className="h-4 w-4" />
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 sm:flex">
                <Volume2 className="h-4 w-4 text-white/75" />
                <input
                  type="range"
                  aria-label="Volumen de la radio"
                  min={0}
                  max={1}
                  step={0.05}
                  value={radio?.volume ?? 0.8}
                  onChange={(e) => radio?.setVolume(Number(e.target.value))}
                  className="h-1.5 w-24 cursor-pointer accent-[#E6C260]"
                />
              </div>
              <Link
                to="/radio"
                aria-label="Abrir pantalla completa de radio"
                className="rounded-lg p-1.5 text-white/75 transition hover:bg-white/10 hover:text-white"
              >
                <Maximize2 className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
