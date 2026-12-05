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
import { AdvientoBanner, AdvientoSparkle } from "./AdvientoOrnaments";
import { BottomNav } from "./BottomNav";
import { GospelCard } from "./GospelCard";
import { Logo } from "./Logo";
import { QuickAccess } from "./QuickAccess";

const MobileHomeAdFallback = ({ isAdviento }: { isAdviento: boolean }) => (
  <div
    className={
      isAdviento
        ? "lvj-adviento-quick-card relative min-h-[104px] overflow-hidden rounded-2xl px-4 py-4"
        : "relative min-h-[104px] overflow-hidden rounded-2xl border border-gold/35 bg-navy/75 px-4 py-4 shadow-deep"
    }
  >
    {!isAdviento && (
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_20%,rgba(246,197,74,0.22),transparent_34%),linear-gradient(135deg,rgba(6,24,38,0.96),rgba(4,10,20,0.9))]" />
    )}
    <div className="relative z-10 flex h-full items-center justify-between gap-4">
      <div className="min-w-0">
        <div
          className={`text-[0.68rem] font-extrabold uppercase tracking-[0.22em] ${
            isAdviento ? "text-[#F2D27A]" : "text-gold/90"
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

const MobileHomeAd = ({ isAdviento }: { isAdviento: boolean }) => {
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
        fallback={<MobileHomeAdFallback isAdviento={isAdviento} />}
      />
    </aside>
  );
};

export const MobileHome = () => {
  const { isAdviento, assets } = useAppTheme();

  if (isAdviento) {
    return (
      <div className="lvj-adviento-page relative min-h-screen overflow-x-hidden text-white">
        <main className="relative z-0 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          {/*
            El hero conserva la proporcion natural de la imagen (1200x896) para
            que la corona, las velas y el nacimiento nunca se recorten en
            telefonos de 320 a 430 px. Solo se limita la altura en pantallas
            muy anchas para no empujar el contenido.
          */}
          <section className="relative aspect-[1200/896] max-h-[360px] w-full overflow-hidden">
            <img
              src={assets.heroImage}
              alt="Corona de Adviento con cuatro velas encendidas"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(24,7,42,0.62)_0%,rgba(24,7,42,0.06)_32%,rgba(34,11,58,0.88)_100%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-[#200A38] min-[380px]:h-20"
            />

            {/* Encabezado: logo, titulo y descripcion en una sola fila flexible */}
            <div className="absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 px-2.5 pt-[max(0.5rem,env(safe-area-inset-top))] min-[360px]:gap-3 min-[360px]:px-3">
              <Logo size="md" className="shrink-0 min-[360px]:[&>img]:h-16" />

              <div className="flex min-w-0 max-w-[63%] flex-col items-end text-right min-[360px]:max-w-[60%]">
                <div className="flex items-center gap-1 min-[360px]:gap-1.5">
                  {assets.coronaImage ? (
                    <img
                      src={assets.coronaImage}
                      alt="Corona de Adviento"
                      className="lvj-adviento-corona-mask hidden h-10 w-10 shrink-0 object-contain drop-shadow-[0_0_12px_rgba(240,207,123,0.45)] min-[360px]:block min-[380px]:h-11 min-[380px]:w-11"
                    />
                  ) : null}
                  <div className="relative">
                    <AdvientoSparkle className="absolute -top-2 right-4 h-3 w-3 opacity-90 min-[360px]:right-6 min-[360px]:h-3.5 min-[360px]:w-3.5" />
                    <h1 className="lvj-adviento-script text-[2rem] leading-[0.9] text-white drop-shadow-[0_2px_14px_rgba(240,207,123,0.45)] min-[360px]:text-[2.2rem] min-[380px]:text-[2.6rem] min-[380px]:leading-[0.88]">
                      Adviento
                    </h1>
                  </div>
                </div>
                <p className="mt-1 w-full text-[10px] font-medium leading-[1.3] text-white/95 drop-shadow-[0_1px_6px_rgba(10,3,20,0.88)] min-[360px]:text-[11px] min-[380px]:max-w-[240px] min-[380px]:text-[11.5px] min-[380px]:leading-[1.35]">
                  Tiempo de esperanza, vigilancia y preparaci&oacute;n para la venida del Se&ntilde;or.
                </p>
              </div>
            </div>
          </section>

          <section className="relative z-10 -mt-6 px-4">
            <Link
              to="/capilla"
              className="lvj-adviento-capilla-card group flex min-h-[78px] items-center gap-3 rounded-[18px] px-3 py-3 transition active:scale-[0.985] min-[360px]:min-h-[80px] min-[360px]:gap-3.5 min-[360px]:rounded-[20px] min-[360px]:px-3.5 min-[380px]:min-h-[80px] min-[380px]:gap-4 min-[380px]:px-4"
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

          <section className="relative z-20 mt-6 px-4">
            <QuickAccess compact />
          </section>

          <section className="mt-6 px-4">
            <AdvientoBanner />
          </section>

          <section className="mt-4 px-4">
            <GospelCard />
          </section>

          <section className="mt-3 px-4 pb-28">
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
