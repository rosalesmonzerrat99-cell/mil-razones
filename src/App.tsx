import { useEffect, useState } from "react";
import { AppState } from "./types";
import { databaseService } from "./lib/firebase";
import { motion, AnimatePresence } from "motion/react";
import { 
  Heart, Home, Calendar, Sparkles, Mail, Music, Settings, Quote, Star
} from "lucide-react";

// Importar componentes modulares
import Counter from "./components/Counter";
import HistoryTimeline from "./components/HistoryTimeline";
import ReasonsSection from "./components/ReasonsSection";
import LettersSection from "./components/LettersSection";
import PlaylistSection from "./components/PlaylistSection";
import AdminPanel from "./components/AdminPanel";

type ActiveTab = "home" | "history" | "reasons" | "letters" | "playlist";

interface FloatingHeart {
  id: number;
  left: number;
  size: number;
  delay: number;
  duration: number;
}

export default function App() {
  const [appState, setAppState] = useState<AppState | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>("home");
  const [showAdmin, setShowAdmin] = useState(false);
  const [floatingHearts, setFloatingHearts] = useState<FloatingHeart[]>([]);

  // Suscribirse a los datos en tiempo real de Firebase/LocalStorage
  useEffect(() => {
    const unsubscribe = databaseService.onValue((state) => {
      setAppState(state);
    });
    return () => unsubscribe();
  }, []);

  // Generar corazones flotantes románticos de fondo de forma continua
  useEffect(() => {
    const createHeart = () => {
      const newHeart: FloatingHeart = {
        id: Date.now() + Math.random(),
        left: Math.random() * 95, // Porcentaje de ancho de pantalla
        size: Math.random() * 15 + 10, // Tamaño en px (10px a 25px)
        delay: Math.random() * 2,
        duration: Math.random() * 6 + 6 // Duración de subida en segundos (6s a 12s)
      };

      setFloatingHearts((prev) => [...prev, newHeart]);

      // Eliminar el corazón después de que termine su animación para no sobrecargar la memoria
      setTimeout(() => {
        setFloatingHearts((prev) => prev.filter((h) => h.id !== newHeart.id));
      }, (newHeart.duration + 2) * 1000);
    };

    // Crear un lote inicial
    for (let i = 0; i < 6; i++) {
      setTimeout(createHeart, i * 800);
    }

    const interval = setInterval(createHeart, 2500);
    return () => clearInterval(interval);
  }, []);

  if (!appState) {
    return (
      <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center text-rose-300 gap-4">
        <div className="w-10 h-10 rounded-full border-4 border-rose-500/10 border-t-rose-500 animate-spin"></div>
        <p className="font-serif italic text-sm">Cargando nuestro rincón secreto...</p>
      </div>
    );
  }

  const { settings, reasons, history, letters, songs, coupons, trivia } = appState;

  return (
    <div className="min-h-screen bg-[#050505] text-[#e2e2e4] relative overflow-hidden font-sans flex flex-col selection:bg-rose-500/30 selection:text-white" id="main-app-container">
      
      {/* Patrón decorativo de Lily en el fondo (Opacidad ultra suave de ensueño) */}
      <div 
        className="fixed inset-0 pointer-events-none z-0 opacity-[0.06] bg-center bg-no-repeat bg-cover filter grayscale select-none"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1550950158-d0d960dff51b?q=80&w=1200')`
        }}
      ></div>

      {/* Contenedor de corazones flotantes de fondo */}
      <div className="fixed inset-0 pointer-events-none z-10 overflow-hidden" id="heart-rain-container">
        <AnimatePresence>
          {floatingHearts.map((heart) => (
            <motion.div
              key={heart.id}
              initial={{ y: "105vh", opacity: 0, scale: 0.5 }}
              animate={{ 
                y: "-10vh", 
                opacity: [0, 0.4, 0.4, 0],
                x: ["0px", `${Math.sin(heart.id) * 30}px`, `${Math.cos(heart.id) * 20}px`]
              }}
              exit={{ opacity: 0 }}
              transition={{ 
                duration: heart.duration, 
                ease: "linear",
                x: { duration: heart.duration, ease: "easeInOut" }
              }}
              className="absolute text-rose-500/40"
              style={{
                left: `${heart.left}%`,
                width: heart.size,
                height: heart.size,
              }}
            >
              <Heart className="w-full h-full fill-current" />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* ENCABEZADO SUPERIOR DEL APPLET */}
      <header className="flex justify-between items-center px-6 py-4 w-full z-40 bg-[#050505]/40 backdrop-blur-xl sticky top-0 border-b border-white/[0.03]">
        <div 
          className="flex items-center gap-2.5 cursor-pointer active:scale-95 transition-transform"
          onClick={() => setActiveTab("home")}
          id="header-brand"
        >
          <Music className="w-5 h-5 text-rose-400" />
          <h1 className="font-serif text-xl font-bold text-rose-300 tracking-tight">
            {settings.appName}
          </h1>
        </div>

        {/* Botón de Latido de Corazón / Trigger para el Panel Admin */}
        <div className="flex items-center gap-3">
          <button 
            className="text-rose-400 hover:text-rose-300 transition-colors bg-white/[0.02] p-2 rounded-full border border-white/5 active:scale-90"
            onClick={() => setShowAdmin(true)}
            title="Panel de Control de Amor"
            id="admin-gear-button"
          >
            <Settings className="w-4 h-4 animate-spin-slow text-rose-300" />
          </button>
          
          <button 
            className="hover:opacity-85 transition-opacity active:scale-95 duration-200"
            onClick={() => setActiveTab("reasons")}
            title="Razones de Amor"
            id="header-heart-button"
          >
            <Heart className="w-6 h-6 text-rose-500 fill-rose-500 animate-[pulse_1.5s_infinite]" />
          </button>
        </div>
      </header>

      {/* CONTENIDO PRINCIPAL CON TRANSICIONES SUAVES */}
      <main className="relative z-20 flex-1 px-6 pt-6 pb-28 max-w-md w-full mx-auto" id="app-content-stage">
        <AnimatePresence mode="wait">
          
          {/* SECCIÓN 1: HOME (PANTALLA 1) */}
          {activeTab === "home" && (
            <motion.div
              key="home-section"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="space-y-8"
            >
              {/* Saludo de Bienvenida */}
              <section className="text-center space-y-3" id="welcome-intro">
                <div className="inline-block bg-rose-500/10 rounded-full px-5 py-1.5 border border-rose-500/20 shadow-sm">
                  <span className="font-sans text-[10px] text-rose-300 tracking-widest uppercase font-bold flex items-center gap-1">
                    <Star className="w-3 h-3 animate-pulse" /> Secret Garden
                  </span>
                </div>
                <h2 className="font-serif text-4xl font-extrabold text-white tracking-tight leading-tight">
                  ¡Hola, Amor!
                </h2>
                <p className="font-sans text-sm text-gray-400 leading-relaxed px-2">
                  Bienvenida a nuestro rincón secreto. Esta app es tan única como lo que siento por vos, <span className="text-rose-400 font-bold decoration-rose-500/50 decoration-2 underline-offset-4 underline">{settings.partnerName}</span>.
                </p>
              </section>

              {/* Widget de Contador Juntos */}
              <Counter settings={settings} />

              {/* Asymmetric Layout: Accesos Rápidos */}
              <section className="grid grid-cols-2 gap-4" id="quick-links-bento">
                <div 
                  onClick={() => setActiveTab("reasons")}
                  className="glass-card rounded-2xl p-5 flex flex-col items-center justify-center text-center h-44 group hover:border-rose-500/30 transition-all cursor-pointer relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-rose-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <div className="w-12 h-12 rounded-full bg-rose-500/10 group-hover:bg-rose-500 text-rose-400 group-hover:text-white flex items-center justify-center mb-3 group-hover:scale-110 transition-all border border-rose-500/10">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <span className="font-serif text-lg font-bold text-white group-hover:text-rose-300 transition-colors">Razones</span>
                  <p className="font-sans text-[10px] text-gray-400 mt-1">Por qué te amo</p>
                </div>

                <div className="flex flex-col gap-4">
                  <div 
                    onClick={() => setActiveTab("letters")}
                    className="glass-card rounded-xl p-4 flex items-center gap-3 h-[calc(50%-8px)] hover:border-rose-500/20 hover:bg-white/[0.03] transition-all cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-full bg-rose-500/10 text-rose-300 flex items-center justify-center border border-rose-500/10">
                      <Mail className="w-4 h-4" />
                    </div>
                    <span className="font-serif font-bold text-sm text-white">Cartas</span>
                  </div>

                  <div 
                    onClick={() => setActiveTab("playlist")}
                    className="glass-card rounded-xl p-4 flex items-center gap-3 h-[calc(50%-8px)] hover:border-rose-500/20 hover:bg-white/[0.03] transition-all cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-full bg-blue-500/10 text-blue-300 flex items-center justify-center border border-blue-500/10">
                      <Music className="w-4 h-4" />
                    </div>
                    <span className="font-serif font-bold text-sm text-white">Playlist</span>
                  </div>
                </div>
              </section>

              {/* Frase del Día (Quote) */}
              <section className="glass-card rounded-2xl p-5 border-rose-500/10 relative overflow-hidden" id="daily-quote-card">
                <Quote className="w-8 h-8 text-rose-500/20 absolute -top-1 -left-1" />
                <p className="font-serif text-sm italic text-gray-200 leading-relaxed pl-3 relative z-10">
                  "Sos el mejor capítulo que la vida escribió en mi historia."
                </p>
                <div className="mt-4 flex items-center gap-2 pl-3">
                  <div className="w-6 h-[2px] bg-rose-500 rounded-full"></div>
                  <span className="font-sans text-[9px] text-gray-500 uppercase tracking-widest font-bold">Hoy</span>
                </div>
              </section>
            </motion.div>
          )}

          {/* SECCIÓN 2: HISTORIA */}
          {activeTab === "history" && (
            <motion.div
              key="history-section"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
            >
              <HistoryTimeline events={history} />
            </motion.div>
          )}

          {/* SECCIÓN 3: RAZONES HUB (TÓCAME, LISTA, CUPONES, TRIVIA) */}
          {activeTab === "reasons" && (
            <motion.div
              key="reasons-section"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
            >
              <ReasonsSection reasons={reasons} coupons={coupons} trivia={trivia} />
            </motion.div>
          )}

          {/* SECCIÓN 4: CARTAS */}
          {activeTab === "letters" && (
            <motion.div
              key="letters-section"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
            >
              <LettersSection letters={letters} />
            </motion.div>
          )}

          {/* SECCIÓN 5: PLAYLIST MÚSICA */}
          {activeTab === "playlist" && (
            <motion.div
              key="playlist-section"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
            >
              <PlaylistSection songs={songs} />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* BARRA DE NAVEGACIÓN INFERIOR (PANTALLAS 1-5) */}
      <nav className="fixed bottom-0 left-0 w-full flex justify-around items-center px-4 py-3 bg-[#0c0e10]/60 backdrop-blur-2xl border-t border-white/[0.05] z-40 pb-safe shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
        
        {/* Nav Home */}
        <button
          onClick={() => setActiveTab("home")}
          className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-full transition-all active:scale-90 ${
            activeTab === "home"
              ? "bg-rose-500 text-white font-semibold scale-105 shadow-md shadow-rose-500/10"
              : "text-gray-400 hover:text-rose-300"
          }`}
          id="nav-home"
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-medium font-sans">Home</span>
        </button>

        {/* Nav History */}
        <button
          onClick={() => setActiveTab("history")}
          className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-full transition-all active:scale-90 ${
            activeTab === "history"
              ? "bg-rose-500 text-white font-semibold scale-105 shadow-md shadow-rose-500/10"
              : "text-gray-400 hover:text-rose-300"
          }`}
          id="nav-history"
        >
          <Calendar className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-medium font-sans">Historia</span>
        </button>

        {/* Nav Reasons */}
        <button
          onClick={() => setActiveTab("reasons")}
          className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-full transition-all active:scale-90 ${
            activeTab === "reasons"
              ? "bg-rose-500 text-white font-semibold scale-105 shadow-md shadow-rose-500/10"
              : "text-gray-400 hover:text-rose-300"
          }`}
          id="nav-reasons"
        >
          <Sparkles className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-medium font-sans">Razones</span>
        </button>

        {/* Nav Letters */}
        <button
          onClick={() => setActiveTab("letters")}
          className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-full transition-all active:scale-90 ${
            activeTab === "letters"
              ? "bg-rose-500 text-white font-semibold scale-105 shadow-md shadow-rose-500/10"
              : "text-gray-400 hover:text-rose-300"
          }`}
          id="nav-letters"
        >
          <Mail className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-medium font-sans">Cartas</span>
        </button>

        {/* Nav Playlist */}
        <button
          onClick={() => setActiveTab("playlist")}
          className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-full transition-all active:scale-90 ${
            activeTab === "playlist"
              ? "bg-rose-500 text-white font-semibold scale-105 shadow-md shadow-rose-500/10"
              : "text-gray-400 hover:text-rose-300"
          }`}
          id="nav-playlist"
        >
          <Music className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-medium font-sans">Playlist</span>
        </button>
      </nav>

      {/* Botón Flotante de Nota Musical (FAB) */}
      <button 
        onClick={() => setActiveTab("playlist")}
        className="fixed bottom-24 right-6 w-12 h-12 bg-rose-500 hover:bg-rose-400 text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-rose-500/25 active:scale-90 transition-transform z-30 animate-float"
        title="Reproductor de Música"
        id="floating-music-fab"
      >
        <Music className="w-5 h-5" />
      </button>

      {/* DIÁLOGO / MODAL DE ADMINISTRACIÓN SECRETO (PANTALLA 10) */}
      <AnimatePresence>
        {showAdmin && (
          <AdminPanel 
            appState={appState} 
            onClose={() => setShowAdmin(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
