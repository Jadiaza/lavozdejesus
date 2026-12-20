import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lazy, Suspense, type ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { RadioPlayerProvider } from "@/context/RadioPlayerContext";
import Index from "./pages/Index.tsx";
import Programacion from "./pages/Programacion.tsx";
import PrayerReminderScheduler from "@/modules/prayers/components/PrayerReminderScheduler";
import AppThemeSync from "@/features/theme/AppThemeSync";
import MaintenanceGate from "@/components/MaintenanceGate";
import AccessGate from "@/components/AccessGate";
import WelcomeAccessPrompt from "@/components/WelcomeAccessPrompt";
import PWAInstaller from "@/components/PWAInstaller";
import Instalar from "./pages/Instalar.tsx";

import RosarioHome from "@/modules/rosary/pages/RosarioHome";
const RosarioModalidad = lazy(() => import("@/modules/rosary/pages/RosarioModalidad"));
const RosarioIntencion = lazy(() => import("@/modules/rosary/pages/RosarioIntencion"));
const RosarioSeleccionMisterios = lazy(() => import("@/modules/rosary/pages/RosarioSeleccionMisterios"));
const RosarioDigital = lazy(() => import("@/modules/rosary/pages/RosarioDigital"));
const RosarioFisico = lazy(() => import("@/modules/rosary/pages/RosarioFisico"));
const RosarioAudio = lazy(() => import("@/modules/rosary/pages/RosarioAudio"));
const RosarioMisterios = lazy(() => import("@/modules/rosary/pages/RosarioMisterios"));
const RosarioConfiguracion = lazy(() => import("@/modules/rosary/pages/RosarioConfiguracion"));
const RosarioDescargas = lazy(() => import("@/modules/rosary/pages/RosarioDescargas"));
const RosarioDiario = lazy(() => import("@/modules/rosary/pages/RosarioDiario"));
const RosarioInfo = lazy(() => import("@/modules/rosary/pages/RosarioInfo"));
import Podcast from "@/modules/podcast/pages/PodcastHome";
const PodcastSeries = lazy(() => import("@/modules/podcast/pages/PodcastSeries"));
const PodcastExternalSeries = lazy(() => import("@/modules/podcast/pages/PodcastExternalSeries"));
import Oraciones from "@/modules/prayers/pages/Oraciones";
const LiturgiaHoras = lazy(() => import("@/modules/prayers/pages/Oraciones").then((module) => ({ default: module.LiturgiaHoras })));
const LiturgiaReader = lazy(() => import("@/modules/prayers/pages/Oraciones").then((module) => ({ default: module.LiturgiaReader })));
const OracionCategorias = lazy(() => import("@/modules/prayers/pages/Oraciones").then((module) => ({ default: module.OracionCategorias })));
const OracionLista = lazy(() => import("@/modules/prayers/pages/Oraciones").then((module) => ({ default: module.OracionLista })));
const OracionDetalle = lazy(() => import("@/modules/prayers/pages/Oraciones").then((module) => ({ default: module.OracionDetalle })));
const DevocionesOraciones = lazy(() => import("@/modules/prayers/pages/Oraciones").then((module) => ({ default: module.DevocionesPage })));
const DevocionDetalle = lazy(() => import("@/modules/prayers/pages/Oraciones").then((module) => ({ default: module.DevocionDetalle })));
const ConsagracionSanMiguel = lazy(() => import("@/modules/prayers/pages/ConsagracionSanMiguel"));
const MisOraciones = lazy(() => import("@/modules/prayers/pages/Oraciones").then((module) => ({ default: module.MisOraciones })));
const PeticionOracion = lazy(() => import("@/modules/prayers/pages/Oraciones").then((module) => ({ default: module.PeticionOracion })));
const PrayerReminders = lazy(() => import("@/modules/prayers/pages/Oraciones").then((module) => ({ default: module.PrayerReminders })));

const Contacto = lazy(() => import("./pages/Contacto.tsx"));
const LecturasDelDia = lazy(() => import("./pages/LecturasDelDia.tsx"));
const Radio = lazy(() => import("./pages/Radio.tsx"));
const Capilla = lazy(() => import("./pages/Capilla.tsx"));
const Intenciones = lazy(() => import("./pages/Intenciones.tsx"));
const NotFound = lazy(() => import("./pages/NotFound.tsx"));
import BibliaHome from "./pages/biblia/BibliaHome.tsx";
const BibliaPlanes = lazy(() => import("./pages/biblia/BibliaPlanes.tsx"));
const BibliaPlanDetalle = lazy(() => import("./pages/biblia/BibliaPlanDetalle.tsx"));
const BibliaPlanJornada = lazy(() => import("./pages/biblia/BibliaPlanJornada.tsx"));
const BibliaBuscar = lazy(() => import("./pages/biblia/BibliaBuscar.tsx"));
const BibliaLeer = lazy(() => import("./pages/biblia/BibliaLeer.tsx"));
const BibliaComparar = lazy(() => import("./pages/biblia/BibliaComparar.tsx"));
const BibliaProximamente = lazy(() => import("./pages/biblia/BibliaProximamente.tsx"));
const BibliaEstudio = lazy(() => import("./pages/biblia/BibliaEstudio.tsx"));
const BibliaMapas = lazy(() => import("./pages/biblia/BibliaMapas.tsx"));
const BibliaPersonajes = lazy(() => import("./pages/biblia/BibliaPersonajes.tsx"));
const BibliaPersonajeDetalle = lazy(() => import("./pages/biblia/BibliaPersonajeDetalle.tsx"));
const BibliaLibros = lazy(() => import("./pages/biblia/BibliaLibros.tsx"));
const BibliaFavoritos = lazy(() => import("./pages/biblia/BibliaFavoritos.tsx"));
const BibliaMiBiblia = lazy(() => import("./pages/biblia/BibliaMiBiblia.tsx"));
import Auth from "./pages/Auth.tsx";
const More = lazy(() => import("./pages/More.tsx"));
const Settings = lazy(() => import("./pages/Settings.tsx"));
const ReadingSettings = lazy(() => import("./pages/ReadingSettings.tsx"));
const AcercaDe = lazy(() => import("./pages/InfoPage.tsx").then((module) => ({ default: module.AcercaDe })));
const Devociones = lazy(() => import("./pages/InfoPage.tsx").then((module) => ({ default: module.Devociones })));
const Donar = lazy(() => import("./pages/InfoPage.tsx").then((module) => ({ default: module.Donar })));
const Eventos = lazy(() => import("./pages/InfoPage.tsx").then((module) => ({ default: module.Eventos })));
const Formacion = lazy(() => import("./pages/InfoPage.tsx").then((module) => ({ default: module.Formacion })));
const Liturgia = lazy(() => import("./pages/InfoPage.tsx").then((module) => ({ default: module.Liturgia })));
const PoliticaPrivacidad = lazy(() => import("./pages/InfoPage.tsx").then((module) => ({ default: module.PoliticaPrivacidad })));
const TerminosCondiciones = lazy(() => import("./pages/InfoPage.tsx").then((module) => ({ default: module.TerminosCondiciones })));
const Testimonios = lazy(() => import("./pages/InfoPage.tsx").then((module) => ({ default: module.Testimonios })));

const queryClient = new QueryClient();

const preloadRouteChunks = () => {
  void Promise.allSettled([
    import("@/modules/prayers/pages/ConsagracionSanMiguel"),
    import("./pages/Radio.tsx"),
    import("./pages/Capilla.tsx"),
    import("./pages/Intenciones.tsx"),
    import("./pages/biblia/BibliaLeer.tsx"),
    import("./pages/biblia/BibliaEstudio.tsx"),
    import("./pages/biblia/BibliaPlanes.tsx"),
    import("./pages/biblia/BibliaLibros.tsx"),
    import("./pages/biblia/BibliaPersonajes.tsx"),
  ]);
};

// Inicia la precarga de rutas secundarias sin bloquear el primer render.
void preloadRouteChunks();

function InstallOnlyGuard({ children }: { children: ReactNode }) {
  const location = useLocation();
  const standalone = window.matchMedia("(display-mode: standalone)").matches ||
    Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
  const ua = navigator.userAgent;

  // Los televisores pueden identificarse como Android, pero no deben recibir
  // la pantalla de instalación diseñada para teléfonos y tabletas.
  const isTvDevice =
    /Android\s*TV|Google\s*TV|GoogleTV|SmartTV|SMART-TV|BRAVIA|Fire\s*TV|AFT[A-Z0-9]+|HbbTV|NetCast|Tizen|webOS|Web0S/i.test(ua);

  const isAppleTablet =
    /iPad/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  // Algunos navegadores de Smart TV no incluyen "Android TV" en el user-agent.
  // La pantalla amplia sin entrada táctil identifica también esos televisores
  // y los computadores, sin afectar teléfonos ni tabletas táctiles.
  const screenWidth = Math.max(window.innerWidth, window.screen.width);
  const screenHeight = Math.max(window.innerHeight, window.screen.height);
  const isWideLandscapeScreen = screenWidth >= 900 && screenWidth / Math.max(screenHeight, 1) >= 1.3;

  const isLargeScreenWithoutTouch =
    screenWidth >= 1024 && navigator.maxTouchPoints === 0;

  // Downloader y algunos navegadores de TV usan un user-agent Android genérico.
  // En televisores el viewport suele ser ancho y horizontal, con cero o un
  // punto táctil (el control remoto), a diferencia de móviles y tabletas.
  const isAndroidTvBrowser =
    /Android/i.test(ua) &&
    isWideLandscapeScreen &&
    navigator.maxTouchPoints <= 1;

  const isMobileOrTablet =
    !isTvDevice &&
    !isLargeScreenWithoutTouch &&
    !isAndroidTvBrowser &&
    (/Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(ua) || isAppleTablet);

  // La instalación obligatoria aplica únicamente a móviles y tabletas.
  // PC y televisores acceden directamente a la aplicación.
  if (!isMobileOrTablet && location.pathname === "/instalar") {
    return <Navigate to="/" replace />;
  }
  if (isMobileOrTablet && !standalone && location.pathname !== "/instalar") {
    return <Navigate to="/instalar" replace />;
  }
  if (isMobileOrTablet && standalone && location.pathname === "/instalar") {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

const App = () => {
  return (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <RadioPlayerProvider>
        <AppThemeSync />
        <PrayerReminderScheduler />
        <BrowserRouter>
          <PWAInstaller />
          <Suspense fallback={<div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#050816] px-6 text-center text-[#F4EBD0]" role="status" aria-live="polite"><img src="/pwa-192.png" alt="" className="h-16 w-16 rounded-2xl opacity-90" /><div className="h-8 w-8 animate-spin rounded-full border-2 border-[#D4AF37]/25 border-t-[#D4AF37]" /><p className="text-sm">Cargando LVJPRAYER…</p><p className="max-w-xs text-xs text-white/50">Estamos preparando este espacio. Si no aparece, vuelve al inicio e inténtalo otra vez.</p></div>}>
            <MaintenanceGate>
              <AccessGate>
                <WelcomeAccessPrompt />
                <InstallOnlyGuard>
                <Routes>
              <Route path="/instalar" element={<Instalar />} />
              <Route path="/" element={<Index />} />
              <Route path="/radio" element={<Radio />} />
              <Route path="/capilla" element={<Capilla />} />
              <Route path="/capilla-virtual" element={<Capilla />} />
              <Route path="/capilla/intenciones" element={<Intenciones />} />
              <Route path="/contacto" element={<Contacto />} />
              <Route path="/lecturas-del-dia" element={<LecturasDelDia />} />
              <Route path="/lectura-del-dia" element={<LecturasDelDia />} />
              <Route path="/programacion" element={<Programacion />} />
              <Route path="/biblia" element={<BibliaHome />} />
              <Route path="/Biblia" element={<BibliaHome />} />
              <Route path="/biblia/buscar" element={<BibliaBuscar />} />
              <Route path="/biblia/leer" element={<BibliaLeer />} />
              <Route path="/biblia/libros" element={<BibliaLibros />} />
              <Route path="/biblia/favoritos" element={<BibliaFavoritos />} />
              <Route path="/biblia/mi-biblia" element={<BibliaMiBiblia />} />
              <Route path="/biblia/comparar" element={<BibliaComparar />} />
              <Route path="/biblia/estudio" element={<BibliaEstudio />} />
              <Route path="/biblia/estudio/:id" element={<BibliaEstudio />} />
              <Route path="/biblia/mapas" element={<BibliaMapas />} />
              <Route path="/biblia/personajes" element={<BibliaPersonajes />} />
              <Route path="/biblia/personajes/:id" element={<BibliaPersonajeDetalle />} />
              <Route path="/biblia/explorar" element={<BibliaPersonajes />} />
              <Route path="/biblia/planes" element={<BibliaPlanes />} />
              <Route path="/biblia/planes/:planId" element={<BibliaPlanDetalle />} />
              <Route path="/biblia/planes/:planId/jornada/:dia" element={<BibliaPlanJornada />} />
              <Route path="/biblia/:section" element={<BibliaProximamente />} />
              <Route path="/mas" element={<More />} />
              <Route path="/configuraciones" element={<Settings />} />
              <Route path="/configuraciones/lectura" element={<ReadingSettings />} />
              <Route path="/acceso" element={<Auth />} />
              <Route path="/acceso/recuperar" element={<Auth />} />
              <Route path="/devociones" element={<Devociones />} />
              <Route path="/liturgia" element={<Liturgia />} />
              <Route path="/formacion" element={<Formacion />} />
              <Route path="/testimonios" element={<Testimonios />} />
              <Route path="/podcast" element={<Podcast />} />
              <Route path="/podcast/santos-arcangeles-33-dias" element={<PodcastSeries />} />
              <Route path="/podcast/rss/:slug" element={<PodcastExternalSeries />} />
              <Route path="/oraciones" element={<Oraciones />} />
              <Route path="/oraciones/liturgia" element={<LiturgiaHoras />} />
              <Route path="/oraciones/liturgia/:hora" element={<LiturgiaReader />} />
              <Route path="/oraciones/categorias" element={<OracionCategorias />} />
              <Route path="/oraciones/categoria/:categoria" element={<OracionLista />} />
              <Route path="/oraciones/oracion/:id" element={<OracionDetalle />} />
              <Route path="/oraciones/devociones" element={<DevocionesOraciones />} />
              <Route path="/oraciones/devociones/:slug" element={<DevocionDetalle />} />
              <Route path="/oraciones/devociones/san-miguel-arcangel/consagracion" element={<ConsagracionSanMiguel />} />
              <Route path="/oraciones/mis-oraciones" element={<MisOraciones />} />
              <Route path="/oraciones/peticion" element={<PeticionOracion />} />
              <Route path="/oraciones/recordatorios" element={<PrayerReminders />} />
              <Route path="/eventos" element={<Eventos />} />
              <Route path="/donar" element={<Donar />} />
              <Route path="/acerca-de" element={<AcercaDe />} />
              <Route path="/quienes-somos" element={<AcercaDe />} />
              <Route path="/politica-de-privacidad" element={<PoliticaPrivacidad />} />
              <Route path="/privacidad" element={<PoliticaPrivacidad />} />
              <Route path="/terminos" element={<TerminosCondiciones />} />
              <Route path="/terminos-y-condiciones" element={<TerminosCondiciones />} />

              <Route path="/rosario" element={<RosarioHome />} />
              <Route path="/rosario/modalidad" element={<RosarioModalidad />} />
              <Route path="/rosario/intencion" element={<RosarioIntencion />} />
              <Route path="/rosario/seleccionar-misterios" element={<RosarioSeleccionMisterios />} />
              <Route path="/rosario/configuracion" element={<RosarioConfiguracion />} />
              <Route path="/rosario/digital" element={<RosarioDigital />} />
              <Route path="/rosario/fisico" element={<RosarioFisico />} />
              <Route path="/rosario/audio" element={<RosarioAudio />} />
              <Route path="/rosario/misterios" element={<RosarioMisterios />} />
              <Route path="/rosario/descargas" element={<RosarioDescargas />} />
              <Route path="/rosario/diario" element={<RosarioDiario />} />
              <Route path="/rosario/informacion" element={<RosarioInfo />} />

              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
                  </Routes>
                </InstallOnlyGuard>
              </AccessGate>
            </MaintenanceGate>
          </Suspense>
        </BrowserRouter>
      </RadioPlayerProvider>
    </TooltipProvider>
  </QueryClientProvider>
  );
};

export default App;
