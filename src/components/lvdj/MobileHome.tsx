/*
==============================================================================
PROYECTO: LA VOZ DE JESUS - PWA RADIO CATOLICA
COMPONENTE: MobileHome.tsx
VERSION: 1.1.0

DESCRIPCION:
Pantalla principal para la experiencia movil de la PWA.
==============================================================================
*/

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { DEFAULT_APP_CONFIG, getAppConfig } from "@/services/sheetsService";
import { useAppTheme } from "@/features/theme/AppThemeSync";
import { AdsenseAd } from "./AdsenseAd";
import { AdvientoSprig } from "./AdvientoOrnaments";
import { BottomNav } from "./BottomNav";
import { GospelCard } from "./GospelCard";
import { Logo } from "./Logo";
import { QuickAccess } from "./QuickAccess";
import navidadRama from "@/assets/navidad/rama.png";

const MobileHomeAdFallback = ({
  isAdviento,
  isNavidad = false,
}: {
  isAdviento: boolean;
  isNavidad?: boolean;
}) => (
  <div
    className={
      isNavidad
        ? "lvj-navidad-quick-card relative min-h-[104px] overflow-hidden rounded-2xl px-4 py-4"
        : isAdviento
          ? "lvj-adviento-quick-card relative min-h-[104px] overflow-hidden rounded-2xl px-4 py-4"
          : "relative min-h-[104px] overflow-hidden rounded-2xl border border-gold/35 bg-navy/75 px-4 py-4 shadow-deep"
    }
  >
    {!isAdviento && !isNavidad && (
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_20%,rgba(246,197,74,0.22),transparent_34%),linear-gradient(135deg,rgba(6,24,38,0.96),rgba(4,10,20,0.9))]" />
    )}
    <div className="relative z-10 flex h-full items-center justify-between gap-4">
      <div className="min-w-0">
        <div
          className={`text-[0.68rem] font-extrabold uppercase tracking-[0.22em] ${
            isNavidad ? "text-[#FFD978]" : isAdviento ? "text-[#F2D27A]" : "text-gold/90"
          }`}
        >
          Espacio publicitario
        </div>
        <div className="mt-2 truncate text-lg font-extrabold leading-tight text-foreground">
          La Voz de Jesus
        </div>
        <div className="mt-1 text-xs font-medium text-foreground/75">
          Acompana esta mision evangelizadora
        </div>
      </div>

      <Link
        to="/contacto"
        className="lvj-btn-primary shrink-0 rounded-full border px-4 py-2 text-xs font-extrabold shadow-gold active:scale-95"
      >
        Paute aqui
      </Link>
    </div>
  </div>
);

const MobileHomeAd = ({
  isAdviento = false,
  isNavidad = false,
}: {
  isAdviento?: boolean;
  isNavidad?: boolean;
}) => {
  const [adsConfig, setAdsConfig] = useState({
    enabled: DEFAULT_APP_CONFIG.ads_enabled,
    clientId: DEFAULT_APP_CONFIG.adsense_client_id,
    slot:
      import.meta.env.VITE_ADSENSE_HOME_SLOT ||
      import.meta.env.VITE_ADSENSE_PROGRAMACION_SLOT ||
      DEFAULT_APP_CONFIG.adsense_programacion_slot,
  });

  useEffect(() => {
    let mounted = true;

    getAppConfig()
      .then((config) => {
        if (!mounted) return;

        setAdsConfig({
          enabled: config.ads_enabled,
          clientId: config.adsense_client_id,
          slot:
            import.meta.env.VITE_ADSENSE_HOME_SLOT ||
            config.adsense_programacion_slot ||
            import.meta.env.VITE_ADSENSE_PROGRAMACION_SLOT ||
            "",
        });
      })
      .catch(() => undefined);

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <aside className="w-full max-w-full overflow-hidden">
      <AdsenseAd
        enabled={adsConfig.enabled}
        clientId={adsConfig.clientId}
        slot={adsConfig.slot}
        format="horizontal"
        fullWidthResponsive
        className="min-h-[104px] rounded-2xl border border-gold/35 bg-navy/75"
        fallback={<MobileHomeAdFallback isAdviento={isAdviento} isNavidad={isNavidad} />}
      />
    </aside>
  );
};

export const MobileHome = () => {
  const { isAdviento, isNavidad, assets, bibleText, bibleReference } = useAppTheme();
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

  if (isNavidad) {
    const activeHero = navidadSlides[navidadSlide % navidadSlides.length] || assets.heroImage;
    const verse = (bibleText || "El Verbo se hizo carne y habitó entre nosotros").trim();
    const ref = (bibleReference || "Jn 1,14").trim();
    const splitMatch = verse.match(/^(.*?)\s+(y\s+habit[oó].*)$/i);
    const verseLine1 = splitMatch ? splitMatch[1] : verse;
    const verseLine2 = splitMatch ? splitMatch[2] : "";

    return (
      <div className="lvj-navidad-page relative min-h-screen overflow-x-hidden text-white">
        <main className="relative z-0 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <section className="relative aspect-[1200/980] min-h-[305px] max-h-[380px] w-full overflow-hidden">
            <img
              src={activeHero}
              alt="Nacimiento de Jesús y Estrella de Belén"
              className="block h-full w-full -translate-x-3 scale-[1.06] object-cover object-[48%_55%]"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(6,21,44,0.38)_0%,rgba(6,21,44,0.12)_34%,transparent_56%,rgba(6,21,44,0.9)_100%),linear-gradient(90deg,transparent_0%,rgba(6,21,44,0.22)_56%,rgba(6,21,44,0.45)_100%)]"
            />

            <header className="absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 px-3 pt-[max(0.55rem,env(safe-area-inset-top))] min-[380px]:px-4">
              <div className="relative flex shrink-0 items-center justify-center rounded-full shadow-[0_0_22px_rgba(232,188,85,0.45)]">
                <img
                  src={assets.logoImage}
                  alt="La Voz de Jesús Radio"
                  className="h-[76px] w-[76px] shrink-0 rounded-full object-contain min-[380px]:h-[84px] min-[380px]:w-[84px]"
                />
              </div>

              <div className="ml-auto flex w-[47%] max-w-[185px] shrink-0 flex-col items-center pt-9 text-center min-[380px]:max-w-[198px] min-[380px]:pt-11 sm:w-[40%] sm:max-w-[225px]">
                <h1 className="lvj-navidad-script text-[2.45rem] leading-[0.88] text-[#FFD978] drop-shadow-[0_2px_16px_rgba(232,188,85,0.55)] min-[380px]:text-[2.85rem]">
                  Navidad
                </h1>
                <img
                  src={navidadRama}
                  alt=""
                  aria-hidden="true"
                  className="mt-0.5 h-6 w-auto object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] min-[380px]:h-7"
                />
                <p className="mt-1 font-display text-[13px] font-medium leading-[1.25] text-white/95 drop-shadow-[0_1px_8px_rgba(3,10,24,0.95)] min-[380px]:text-[14.5px]">
                  <span className="block">{verseLine1}</span>
                  {verseLine2 ? <span className="block">{verseLine2}</span> : null}
                </p>
                <span className="mt-0.5 block font-display text-[12px] font-semibold text-[#FFD978] drop-shadow-[0_1px_8px_rgba(3,10,24,0.95)] min-[380px]:text-[13px]">
                  ({ref})
                </span>
              </div>
            </header>

            {navidadSlides.length > 1 && (
              <div className="absolute bottom-7 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5">
                {navidadSlides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setNavidadSlide(idx)}
                    aria-label={`Ver imagen ${idx + 1} de Navidad`}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === navidadSlide ? "w-5 bg-[#FFD978]" : "w-1.5 bg-white/45"
                    }`}
                  />
                ))}
              </div>
            )}
          </section>

          <section className="relative z-10 -mt-5 px-4">
            <Link
              to="/capilla"
              className="lvj-navidad-capilla-card group flex min-h-[78px] items-center gap-3 rounded-[18px] px-3 py-3 transition active:scale-[0.985] min-[360px]:min-h-[82px] min-[360px]:gap-3.5 min-[360px]:rounded-[20px] min-[360px]:px-3.5 min-[380px]:min-h-[88px] min-[380px]:gap-4 min-[380px]:px-4"
              aria-label="Entrar a la Capilla Virtual"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E8BC55]/85 bg-[radial-gradient(circle_at_35%_30%,#102F55,#06152C)] shadow-[0_6px_18px_rgba(6,21,44,0.45)] min-[360px]:h-14 min-[360px]:w-14">
                <span
                  aria-hidden="true"
                  className="lvj-theme-icon-mask h-8 w-8 min-[360px]:h-9 min-[360px]:w-9 min-[380px]:h-10 min-[380px]:w-10"
                  style={{
                    WebkitMaskImage: 'url("/icons/custodia.png")',
                    maskImage: 'url("/icons/custodia.png")',
                    backgroundColor: "#FFD978",
                  }}
                />
              </span>

              <span className="min-w-0 flex-1 overflow-hidden">
                <span className="block truncate whitespace-nowrap text-[1.1rem] font-extrabold leading-tight tracking-tight text-[#09264A] min-[360px]:text-[1.18rem] min-[380px]:text-[1.28rem]">
                  Capilla
                </span>
                <span className="mt-0.5 block truncate whitespace-nowrap text-[0.8rem] font-semibold leading-[1.15] text-[#102F55] min-[360px]:mt-1 min-[360px]:text-[0.86rem] min-[380px]:text-[0.92rem]">
                  {"Adoraci\u00f3n 24/7"}
                </span>
              </span>

              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#06152C,#09264A)] text-white shadow-[0_6px_14px_rgba(6,21,44,0.4)] transition group-active:scale-95 min-[360px]:h-10 min-[360px]:w-10 min-[380px]:h-11 min-[380px]:w-11">
                <ChevronRight className="h-5 w-5 min-[360px]:h-6 min-[360px]:w-6" strokeWidth={3} />
              </span>
            </Link>
          </section>

          <section className="relative z-20 mt-5 px-4">
            <QuickAccess compact />
          </section>

          <section className="mt-5 px-4">
            <GospelCard />
          </section>

          <section className="mt-3 px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))]">
            <MobileHomeAd isNavidad />
          </section>
        </main>

        <BottomNav />
      </div>
    );
  }

  if (isAdviento) {
    return (
      <div className="lvj-adviento-page relative min-h-screen overflow-x-hidden text-white">
        <main className="relative z-0 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          {/*
            Cabecera de tres zonas: logotipo estacional, titulo liturgico y
            mensaje del tiempo. Se mantiene fuera de la imagen para que el
            Nacimiento nunca tape ni salga recortado.
          */}
          {/*
            Cabecera integrada sobre el cielo morado de adviento-hero para evitar
            cortes horizontales y conservar las tres zonas de la referencia.
          */}
          <section className="relative aspect-[1200/980] min-h-[305px] max-h-[380px] w-full overflow-hidden">
            <img
              src={assets.heroImage}
              alt="Corona de Adviento y Nacimiento de Jesús"
              className="block h-full w-full object-cover object-[50%_76%]"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(24,7,42,0.82)_0%,rgba(27,8,46,0.34)_28%,transparent_48%,transparent_76%,rgba(32,10,56,0.94)_100%)]"
            />

            <header className="absolute inset-x-0 top-0 z-20 flex items-center gap-2 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] min-[360px]:gap-2.5 min-[380px]:gap-3">
              <div className="relative flex shrink-0 items-center justify-center rounded-full bg-[radial-gradient(circle,rgba(255,250,242,0.94)_0%,rgba(248,236,216,0.88)_62%,transparent_72%)] p-0.5 shadow-[0_0_16px_rgba(240,207,123,0.4)]">
                <img
                  src={assets.logoImage}
                  alt="La Voz de Jesús"
                  className="relative h-16 w-16 shrink-0 object-contain min-[380px]:h-[72px] min-[380px]:w-[72px]"
                />
              </div>

              <span
                aria-hidden="true"
                className="h-10 w-px shrink-0 bg-gradient-to-b from-transparent via-[#E6C260]/65 to-transparent"
              />

              <div className="flex min-w-0 shrink-0 flex-col items-center">
                <span className="text-[9px] font-bold uppercase tracking-[0.24em] text-[#F2D27A] min-[360px]:text-[10px]">
                  Tiempo de
                </span>
                <h1 className="lvj-adviento-script text-[2rem] leading-[0.9] text-white drop-shadow-[0_2px_14px_rgba(240,207,123,0.45)] min-[380px]:text-[2.35rem]">
                  Adviento
                </h1>
                <AdvientoSprig className="mt-0.5 h-2.5 w-16 min-[360px]:h-3 min-[360px]:w-20" />
              </div>

              <span
                aria-hidden="true"
                className="h-10 w-px shrink-0 bg-gradient-to-b from-transparent via-[#E6C260]/65 to-transparent"
              />

              <p className="min-w-0 flex-1 text-[10px] font-medium leading-[1.3] text-white/95 drop-shadow-[0_1px_6px_rgba(10,3,20,0.88)] min-[360px]:text-[11px] min-[380px]:leading-[1.35]">
                Tiempo de esperanza, vigilancia y preparaci&oacute;n para la venida del Se&ntilde;or.
              </p>
            </header>
          </section>

          <section className="relative z-10 -mt-5 px-4">
            <Link
              to="/capilla"
              className="lvj-adviento-capilla-card group flex min-h-[78px] items-center gap-3 rounded-[18px] px-3 py-3 transition active:scale-[0.985] min-[360px]:min-h-[82px] min-[360px]:gap-3.5 min-[360px]:rounded-[20px] min-[360px]:px-3.5 min-[380px]:min-h-[88px] min-[380px]:gap-4 min-[380px]:px-4"
              aria-label="Entrar a la Capilla Virtual"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/80 bg-[radial-gradient(circle_at_35%_30%,#521B84,#280B43)] shadow-[0_6px_18px_rgba(35,11,59,0.45)] min-[360px]:h-14 min-[360px]:w-14">
                <span
                  aria-hidden="true"
                  className="lvj-theme-icon-mask h-8 w-8 min-[360px]:h-9 min-[360px]:w-9 min-[380px]:h-10 min-[380px]:w-10"
                  style={{
                    WebkitMaskImage: 'url("/icons/custodia.png")',
                    maskImage: 'url("/icons/custodia.png")',
                    backgroundColor: "#F4D06F",
                  }}
                />
              </span>

              <span className="min-w-0 flex-1 overflow-hidden">
                <span className="block truncate whitespace-nowrap text-[1.1rem] font-extrabold leading-tight tracking-tight text-[#230B3B] min-[360px]:text-[1.18rem] min-[380px]:text-[1.28rem]">
                  Capilla
                </span>
                <span className="mt-0.5 block truncate whitespace-nowrap text-[0.8rem] font-semibold leading-[1.15] text-[#3E1C61] min-[360px]:mt-1 min-[360px]:text-[0.86rem] min-[380px]:text-[0.92rem]">
                  {"Adoraci\u00f3n 24/7"}
                </span>
              </span>

              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#4B157A,#7B29B8)] text-white shadow-[0_6px_14px_rgba(75,21,122,0.4)] transition group-active:scale-95 min-[360px]:h-10 min-[360px]:w-10 min-[380px]:h-11 min-[380px]:w-11">
                <ChevronRight className="h-5 w-5 min-[360px]:h-6 min-[360px]:w-6" strokeWidth={3} />
              </span>
            </Link>
          </section>

          <section className="relative z-20 mt-5 px-4">
            <QuickAccess compact />
          </section>

          {/*
            La tarjeta decorativa de Adviento (farol) se retira de la pantalla
            de inicio: el componente permanece disponible para otros usos y el
            recurso grafico no se elimina.
          */}
          <section className="mt-5 px-4">
            <GospelCard />
          </section>

          <section className="mt-3 px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))]">
            <MobileHomeAd isAdviento />
          </section>
        </main>

        <BottomNav />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-navy-deep text-foreground">
      <main className="relative z-0 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <section className="relative h-[340px] w-full">
          <img
            src="/mobile-monstrance.png"
            alt="Santisimo Sacramento"
            className="absolute inset-0 h-full w-full object-cover brightness-110"
          />

          <div className="absolute left-2 top-2 z-20">
            <Logo size="lg" />
          </div>

          <div className="pointer-events-none absolute inset-0 bg-gradient-radial-gold opacity-55 mix-blend-screen" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-background" />
        </section>

        <section className="relative z-10 -mt-7 px-4">
          <Link
            to="/capilla"
            className="lvj-btn-primary group flex min-h-[88px] items-center gap-3 rounded-2xl border px-3 py-4 shadow-[0_18px_42px_rgba(0,0,0,0.38)] transition active:scale-[0.985] min-[380px]:min-h-[92px] min-[380px]:gap-4 min-[380px]:p-4"
            aria-label="Entrar a la Capilla Virtual"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full shadow-[0_8px_22px_rgba(0,0,0,0.28)] min-[380px]:h-16 min-[380px]:w-16" style={{ backgroundColor: "var(--lvj-theme-background)", border: "1px solid var(--lvj-button-primary-border)" }}>
              <span
                aria-hidden="true"
                className="lvj-theme-icon-mask h-9 w-9 min-[380px]:h-11 min-[380px]:w-11"
                style={{
                  WebkitMaskImage: 'url("/icons/custodia.png")',
                  maskImage: 'url("/icons/custodia.png")',
                  backgroundColor: "var(--lvj-card-icon)",
                }}
              />
            </span>

            <span className="min-w-0 flex-1 overflow-hidden">
              <span className="block truncate whitespace-nowrap text-[1.05rem] font-extrabold leading-tight tracking-tight min-[380px]:text-[1.18rem]">
                <span className="min-[380px]:hidden">Capilla</span>
                <span className="hidden min-[380px]:inline">Entrar a la Capilla</span>
              </span>
              <span className="mt-1.5 block truncate whitespace-nowrap text-[0.78rem] font-semibold leading-[1.1] text-[color:color-mix(in_srgb,var(--lvj-button-primary-text)_80%,transparent)] min-[380px]:hidden">
                {"Adoraci\u00f3n 24/7"}
              </span>
              <span className="mt-1.5 hidden truncate whitespace-nowrap text-[0.9rem] font-semibold leading-[1.1] text-[color:color-mix(in_srgb,var(--lvj-button-primary-text)_80%,transparent)] min-[380px]:block">
                {"Adoraci\u00f3n Eucar\u00edstica 24/7"}
              </span>
            </span>

            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition group-active:scale-95 min-[380px]:h-12 min-[380px]:w-12" style={{ backgroundColor: "var(--lvj-button-secondary-bg)", color: "var(--lvj-button-secondary-text)", border: "1px solid var(--lvj-button-secondary-border)" }}>
              <ChevronRight className="h-6 w-6 min-[380px]:h-7 min-[380px]:w-7" strokeWidth={3} />
            </span>
          </Link>
        </section>

        <section className="relative z-20 mt-5 px-4">
          <QuickAccess compact />
        </section>

        <section className="mt-4 px-4">
          <GospelCard />
        </section>

        <section className="mt-3 px-4 pb-28">
          <MobileHomeAd isAdviento={false} />
        </section>
      </main>

      <BottomNav />
    </div>
  );
};
