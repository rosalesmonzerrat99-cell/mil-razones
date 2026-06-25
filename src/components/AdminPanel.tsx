import { useState, FormEvent } from "react";
import { AppState, Reason, HistoryEvent, Letter, Song, Coupon, TriviaQuestion } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { authService, databaseService } from "../lib/firebase";
import { 
  X, Lock, Key, Settings, Heart, Plus, Trash2, Edit2, Music, Calendar, Mail, Gift, HelpCircle, Eye, LogOut, Check
} from "lucide-react";

interface AdminPanelProps {
  appState: AppState;
  onClose: () => void;
}

type ManageSection = "none" | "reasons" | "songs" | "history" | "letters" | "coupons" | "trivia" | "settings";

export default function AdminPanel({ appState, onClose }: AdminPanelProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("admin@amor.com");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // Sección que se está gestionando actualmente
  const [activeSection, setActiveSection] = useState<ManageSection>("none");

  // Estados temporales para los formularios de creación
  const [newReasonText, setNewReasonText] = useState("");
  
  const [newSong, setNewSong] = useState({ title: "", artist: "", url: "", coverUrl: "" });
  
  const [newHistory, setNewHistory] = useState({ date: "", title: "", quote: "", description: "", imageUrl: "" });
  
  const [newLetter, setNewLetter] = useState({ mood: "", title: "", emoji: "✉️", content: "", isLocked: true, unlockQuestion: "", unlockAnswer: "" });
  
  const [newCoupon, setNewCoupon] = useState({ title: "", description: "", icon: "volunteer_activism" });
  
  const [newTrivia, setNewTrivia] = useState({ question: "", option1: "", option2: "", option3: "", option4: "", correctAnswer: 0 });

  const [partnerName, setPartnerName] = useState(appState.settings.partnerName);
  const [anniversaryDate, setAnniversaryDate] = useState(appState.settings.startDate.split("T")[0]);

  // Manejar Login
  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    try {
      await authService.signIn(email, password);
      setIsAuthenticated(true);
    } catch (err: any) {
      setErrorMsg(err.message || "Error al iniciar sesión.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await authService.signOut();
    setIsAuthenticated(false);
    setPassword("");
    setActiveSection("none");
  };

  // Guardar Ajustes Generales
  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    databaseService.updateSettings({
      partnerName,
      startDate: new Date(anniversaryDate).toISOString()
    });
    alert("¡Ajustes generales actualizados con éxito!");
    setActiveSection("none");
  };

  // CRUD Razones
  const handleAddReason = (e: FormEvent) => {
    e.preventDefault();
    if (!newReasonText.trim()) return;
    databaseService.addReason(newReasonText.trim());
    setNewReasonText("");
  };

  // CRUD Playlist
  const handleAddSong = (e: FormEvent) => {
    e.preventDefault();
    if (!newSong.title || !newSong.artist || !newSong.url) return;
    databaseService.addSong({
      title: newSong.title,
      artist: newSong.artist,
      url: newSong.url,
      coverUrl: newSong.coverUrl || "/src/assets/images/hands_holding_romance_1782418239251.jpg"
    });
    setNewSong({ title: "", artist: "", url: "", coverUrl: "" });
  };

  // CRUD Historia
  const handleAddHistory = (e: FormEvent) => {
    e.preventDefault();
    if (!newHistory.date || !newHistory.title || !newHistory.description) return;
    databaseService.addHistoryEvent({
      date: newHistory.date.toUpperCase(),
      title: newHistory.title,
      quote: newHistory.quote ? newHistory.quote : undefined,
      description: newHistory.description,
      images: newHistory.imageUrl ? [newHistory.imageUrl] : []
    });
    setNewHistory({ date: "", title: "", quote: "", description: "", imageUrl: "" });
  };

  // CRUD Cartas
  const handleAddLetter = (e: FormEvent) => {
    e.preventDefault();
    if (!newLetter.mood || !newLetter.title || !newLetter.content) return;
    databaseService.addLetter({
      mood: newLetter.mood,
      title: newLetter.title,
      emoji: newLetter.emoji,
      content: newLetter.content,
      isLocked: newLetter.isLocked,
      isUnlockedByAnswer: newLetter.unlockQuestion ? true : false,
      unlockQuestion: newLetter.unlockQuestion || undefined,
      unlockAnswer: newLetter.unlockAnswer || undefined
    });
    setNewLetter({ mood: "", title: "", emoji: "✉️", content: "", isLocked: true, unlockQuestion: "", unlockAnswer: "" });
  };

  // CRUD Cupones
  const handleAddCoupon = (e: FormEvent) => {
    e.preventDefault();
    if (!newCoupon.title || !newCoupon.description) return;
    databaseService.addCoupon({
      title: newCoupon.title,
      description: newCoupon.description,
      icon: newCoupon.icon
    });
    setNewCoupon({ title: "", description: "", icon: "volunteer_activism" });
  };

  // CRUD Trivia
  const handleAddTrivia = (e: FormEvent) => {
    e.preventDefault();
    if (!newTrivia.question || !newTrivia.option1 || !newTrivia.option2) return;
    databaseService.addTriviaQuestion({
      question: newTrivia.question,
      options: [newTrivia.option1, newTrivia.option2, newTrivia.option3, newTrivia.option4].filter(Boolean),
      correctAnswer: newTrivia.correctAnswer
    });
    setNewTrivia({ question: "", option1: "", option2: "", option3: "", option4: "", correctAnswer: 0 });
  };

  return (
    <div className="fixed inset-0 bg-black/95 z-[999] flex items-center justify-center p-4 backdrop-blur-lg overflow-y-auto">
      <div className="glass-card rounded-2xl max-w-lg w-full border-white/10 my-8 shadow-2xl relative overflow-hidden" style={{ minHeight: "450px" }}>
        
        {/* Cabecera común */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-white/5 bg-white/[0.01]">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-rose-400" />
            <span className="font-serif text-lg font-bold text-white">Panel de Control</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors bg-white/5 p-1.5 rounded-full border border-white/5">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* CONTENIDO 1: AUTENTICACIÓN (LOGIN) */}
        {!isAuthenticated ? (
          <div className="p-6">
            <div className="text-center mb-8">
              <div className="w-14 h-14 rounded-full bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto mb-3 border border-rose-500/15">
                <Lock className="w-6 h-6 animate-pulse" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-white">Acceso de Administrador</h3>
              <p className="font-sans text-xs text-gray-400 mt-2 max-w-xs mx-auto">
                Ingresa tus credenciales o clave de amor secreta para personalizar este rincón especial.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4 max-w-sm mx-auto">
              <div>
                <label className="block text-[11px] font-sans text-gray-400 uppercase tracking-widest mb-1.5 font-semibold">Correo Electrónico (Opcional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/[0.02] border border-white/10 text-white rounded-xl py-3 px-4 text-sm font-sans focus:outline-none focus:border-rose-500/50"
                  placeholder="admin@amor.com"
                />
              </div>

              <div>
                <label className="block text-[11px] font-sans text-gray-400 uppercase tracking-widest mb-1.5 font-semibold">Clave de Amor Secreta</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-4 flex items-center text-gray-500">
                    <Key className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white/[0.02] border border-white/10 text-white rounded-xl py-3 pl-11 pr-4 text-sm font-sans focus:outline-none focus:border-rose-500/50"
                    placeholder="Contraseña (Tip: ingresa 'amor')"
                  />
                </div>
                <p className="text-[10px] text-gray-500 mt-1.5 italic">
                  * Tip: Escribe la palabra <span className="text-rose-300 font-semibold">amor</span> o <span className="text-rose-300 font-semibold">teamo</span> para acceder.
                </p>
              </div>

              {errorMsg && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-300 p-3 rounded-xl text-xs text-center font-medium">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-rose-500 hover:bg-rose-400 text-white font-sans text-xs font-semibold rounded-xl transition-all shadow-md shadow-rose-500/10 flex items-center justify-center gap-1.5"
              >
                {loading ? "Verificando..." : "Acceder al Panel"}
              </button>
            </form>
          </div>
        ) : (
          /* CONTENIDO 2: PANEL PRINCIPAL O SUB-SECCIÓN CRUD */
          <div className="p-6">
            <AnimatePresence mode="wait">
              {/* SUB-PANTALLA: MENÚ PRINCIPAL */}
              {activeSection === "none" && (
                <motion.div
                  key="main-menu"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <div className="flex justify-between items-center bg-white/[0.02] border border-white/5 p-4 rounded-xl">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></div>
                      <span className="font-sans text-xs text-gray-400">Live Sync Activado</span>
                    </div>
                    <button onClick={handleLogout} className="flex items-center gap-1.5 text-xs text-rose-300 font-semibold hover:text-rose-400 transition-colors bg-white/5 px-2.5 py-1 rounded-lg border border-white/5">
                      <LogOut className="w-3.5 h-3.5" />
                      Salir
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Botón Ajustes Generales */}
                    <button
                      onClick={() => setActiveSection("settings")}
                      className="glass-card rounded-xl p-4 border-white/5 hover:border-rose-500/30 text-left transition-all flex flex-col justify-between h-28"
                    >
                      <Settings className="w-6 h-6 text-rose-300" />
                      <div>
                        <h4 className="font-serif font-bold text-white text-sm">Ajustes de la App</h4>
                        <p className="font-sans text-[10px] text-gray-400 mt-1">Aniversario y pareja</p>
                      </div>
                    </button>

                    {/* Botón Razones */}
                    <button
                      onClick={() => setActiveSection("reasons")}
                      className="glass-card rounded-xl p-4 border-white/5 hover:border-rose-500/30 text-left transition-all flex flex-col justify-between h-28"
                    >
                      <Heart className="w-6 h-6 text-rose-400 fill-rose-500/20" />
                      <div>
                        <h4 className="font-serif font-bold text-white text-sm">Razones</h4>
                        <p className="font-sans text-[10px] text-gray-400 mt-1">{appState.reasons.length} razones de amor</p>
                      </div>
                    </button>

                    {/* Botón Playlist */}
                    <button
                      onClick={() => setActiveSection("songs")}
                      className="glass-card rounded-xl p-4 border-white/5 hover:border-rose-500/30 text-left transition-all flex flex-col justify-between h-28"
                    >
                      <Music className="w-6 h-6 text-blue-400" />
                      <div>
                        <h4 className="font-serif font-bold text-white text-sm">Playlist</h4>
                        <p className="font-sans text-[10px] text-gray-400 mt-1">{appState.songs.length} temas musicales</p>
                      </div>
                    </button>

                    {/* Botón Historia */}
                    <button
                      onClick={() => setActiveSection("history")}
                      className="glass-card rounded-xl p-4 border-white/5 hover:border-rose-500/30 text-left transition-all flex flex-col justify-between h-28"
                    >
                      <Calendar className="w-6 h-6 text-amber-400" />
                      <div>
                        <h4 className="font-serif font-bold text-white text-sm">Historia</h4>
                        <p className="font-sans text-[10px] text-gray-400 mt-1">{appState.history.length} hitos de amor</p>
                      </div>
                    </button>

                    {/* Botón Cartas */}
                    <button
                      onClick={() => setActiveSection("letters")}
                      className="glass-card rounded-xl p-4 border-white/5 hover:border-rose-500/30 text-left transition-all flex flex-col justify-between h-28"
                    >
                      <Mail className="w-6 h-6 text-purple-400" />
                      <div>
                        <h4 className="font-serif font-bold text-white text-sm">Cartas</h4>
                        <p className="font-sans text-[10px] text-gray-400 mt-1">{appState.letters.length} cartas íntimas</p>
                      </div>
                    </button>

                    {/* Botón Cupones */}
                    <button
                      onClick={() => setActiveSection("coupons")}
                      className="glass-card rounded-xl p-4 border-white/5 hover:border-rose-500/30 text-left transition-all flex flex-col justify-between h-28"
                    >
                      <Gift className="w-6 h-6 text-emerald-400" />
                      <div>
                        <h4 className="font-serif font-bold text-white text-sm">Cupones</h4>
                        <p className="font-sans text-[10px] text-gray-400 mt-1">{appState.coupons.length} cupones</p>
                      </div>
                    </button>

                    {/* Botón Trivia */}
                    <button
                      onClick={() => setActiveSection("trivia")}
                      className="glass-card rounded-xl p-4 border-white/5 hover:border-rose-500/30 text-left transition-all flex flex-col justify-between h-28 col-span-2"
                    >
                      <HelpCircle className="w-6 h-6 text-cyan-400" />
                      <div>
                        <h4 className="font-serif font-bold text-white text-sm">Trivia</h4>
                        <p className="font-sans text-[10px] text-gray-400 mt-1">{appState.trivia.length} preguntas de conocimiento de pareja</p>
                      </div>
                    </button>
                  </div>
                </motion.div>
              )}

              {/* SUB-PANTALLA: AJUSTES */}
              {activeSection === "settings" && (
                <motion.div key="settings-sec" initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -15 }} className="space-y-4">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-serif text-lg font-bold text-white">Ajustes de la App</h4>
                    <button onClick={() => setActiveSection("none")} className="text-xs text-rose-300 font-semibold hover:underline">Volver</button>
                  </div>

                  <form onSubmit={handleSaveSettings} className="space-y-4">
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Nombre de tu Pareja</label>
                      <input
                        type="text"
                        required
                        value={partnerName}
                        onChange={(e) => setPartnerName(e.target.value)}
                        className="w-full bg-white/[0.02] border border-white/10 text-white rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Fecha de Aniversario / Inicio</label>
                      <input
                        type="date"
                        required
                        value={anniversaryDate}
                        onChange={(e) => setAnniversaryDate(e.target.value)}
                        className="w-full bg-white/[0.02] border border-white/10 text-white rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <button type="submit" className="w-full py-2.5 bg-rose-500 hover:bg-rose-400 text-white text-xs font-semibold rounded-xl transition-all">
                      Guardar Ajustes
                    </button>
                  </form>
                </motion.div>
              )}

              {/* SUB-PANTALLA: RAZONES */}
              {activeSection === "reasons" && (
                <motion.div key="reasons-sec" initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -15 }} className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-serif text-lg font-bold text-white">Gestionar Razones</h4>
                    <button onClick={() => setActiveSection("none")} className="text-xs text-rose-300 font-semibold hover:underline">Volver</button>
                  </div>

                  {/* Formulario rápido para añadir */}
                  <form onSubmit={handleAddReason} className="flex gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Escribe una nueva razón de amor..."
                      value={newReasonText}
                      onChange={(e) => setNewReasonText(e.target.value)}
                      className="flex-1 bg-white/[0.02] border border-white/10 text-white rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-rose-500"
                    />
                    <button type="submit" className="px-3 bg-rose-500 hover:bg-rose-400 text-white rounded-xl flex items-center justify-center">
                      <Plus className="w-4 h-4" />
                    </button>
                  </form>

                  <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1.5 custom-scrollbar">
                    {appState.reasons.map((r) => (
                      <div key={r.id} className="bg-white/[0.01] border border-white/5 p-3 rounded-xl flex justify-between gap-4 items-center">
                        <div className="flex gap-2 items-start min-w-0">
                          <span className="font-serif font-bold text-rose-300 text-xs mt-0.5 shrink-0">#{r.number}</span>
                          <p className="font-sans text-xs text-gray-300 truncate">{r.text}</p>
                        </div>
                        <button onClick={() => databaseService.deleteReason(r.id)} className="text-gray-500 hover:text-rose-400 shrink-0">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* SUB-PANTALLA: SONGS */}
              {activeSection === "songs" && (
                <motion.div key="songs-sec" initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -15 }} className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-serif text-lg font-bold text-white">Gestionar Playlist</h4>
                    <button onClick={() => setActiveSection("none")} className="text-xs text-rose-300 font-semibold hover:underline">Volver</button>
                  </div>

                  {/* Formulario rápido para añadir */}
                  <form onSubmit={handleAddSong} className="space-y-2 bg-white/[0.02] border border-white/5 p-3 rounded-xl">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Título de la canción"
                        value={newSong.title}
                        onChange={(e) => setNewSong({ ...newSong, title: e.target.value })}
                        className="bg-white/[0.02] border border-white/10 text-white rounded-lg py-1.5 px-2.5 text-xs focus:outline-none focus:border-rose-500"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Artista / Grupo"
                        value={newSong.artist}
                        onChange={(e) => setNewSong({ ...newSong, artist: e.target.value })}
                        className="bg-white/[0.02] border border-white/10 text-white rounded-lg py-1.5 px-2.5 text-xs focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <input
                      type="url"
                      required
                      placeholder="URL de Audio mp3 directa"
                      value={newSong.url}
                      onChange={(e) => setNewSong({ ...newSong, url: e.target.value })}
                      className="w-full bg-white/[0.02] border border-white/10 text-white rounded-lg py-1.5 px-2.5 text-xs focus:outline-none focus:border-rose-500"
                    />
                    <input
                      type="text"
                      placeholder="URL de Imagen de Portada (Opcional)"
                      value={newSong.coverUrl}
                      onChange={(e) => setNewSong({ ...newSong, coverUrl: e.target.value })}
                      className="w-full bg-white/[0.02] border border-white/10 text-white rounded-lg py-1.5 px-2.5 text-xs focus:outline-none focus:border-rose-500"
                    />
                    <button type="submit" className="w-full py-1.5 bg-rose-500 hover:bg-rose-400 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1">
                      <Plus className="w-3.5 h-3.5" /> Agregar Canción
                    </button>
                  </form>

                  <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1.5 custom-scrollbar">
                    {appState.songs.map((s) => (
                      <div key={s.id} className="bg-white/[0.01] border border-white/5 p-2.5 rounded-xl flex justify-between gap-4 items-center">
                        <div className="min-w-0">
                          <h5 className="font-serif font-bold text-white text-xs truncate">{s.title}</h5>
                          <p className="font-sans text-[10px] text-gray-400 truncate">{s.artist}</p>
                        </div>
                        <button onClick={() => databaseService.deleteSong(s.id)} className="text-gray-500 hover:text-rose-400 shrink-0">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* SUB-PANTALLA: HISTORIA */}
              {activeSection === "history" && (
                <motion.div key="history-sec" initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -15 }} className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-serif text-lg font-bold text-white">Gestionar Historia</h4>
                    <button onClick={() => setActiveSection("none")} className="text-xs text-rose-300 font-semibold hover:underline">Volver</button>
                  </div>

                  {/* Formulario rápido para añadir */}
                  <form onSubmit={handleAddHistory} className="space-y-2 bg-white/[0.02] border border-white/5 p-3 rounded-xl text-left">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Ej: 12 DE OCTUBRE, 2023"
                        value={newHistory.date}
                        onChange={(e) => setNewHistory({ ...newHistory, date: e.target.value })}
                        className="bg-white/[0.02] border border-white/10 text-white rounded-lg py-1.5 px-2.5 text-xs focus:outline-none focus:border-rose-500"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Título del hito"
                        value={newHistory.title}
                        onChange={(e) => setNewHistory({ ...newHistory, title: e.target.value })}
                        className="bg-white/[0.02] border border-white/10 text-white rounded-lg py-1.5 px-2.5 text-xs focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Cita / Frase destacada (Opcional)"
                      value={newHistory.quote}
                      onChange={(e) => setNewHistory({ ...newHistory, quote: e.target.value })}
                      className="w-full bg-white/[0.02] border border-white/10 text-white rounded-lg py-1.5 px-2.5 text-xs focus:outline-none focus:border-rose-500"
                    />
                    <textarea
                      required
                      placeholder="Descripción poética del momento..."
                      value={newHistory.description}
                      onChange={(e) => setNewHistory({ ...newHistory, description: e.target.value })}
                      rows={2}
                      className="w-full bg-white/[0.02] border border-white/10 text-white rounded-lg py-1.5 px-2.5 text-xs focus:outline-none focus:border-rose-500"
                    />
                    <input
                      type="text"
                      placeholder="URL de foto ilustrativa (Opcional)"
                      value={newHistory.imageUrl}
                      onChange={(e) => setNewHistory({ ...newHistory, imageUrl: e.target.value })}
                      className="w-full bg-white/[0.02] border border-white/10 text-white rounded-lg py-1.5 px-2.5 text-xs focus:outline-none focus:border-rose-500"
                    />
                    <button type="submit" className="w-full py-1.5 bg-rose-500 hover:bg-rose-400 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1">
                      <Plus className="w-3.5 h-3.5" /> Registrar Momento
                    </button>
                  </form>

                  <div className="space-y-2 max-h-[120px] overflow-y-auto pr-1.5 custom-scrollbar">
                    {appState.history.map((h) => (
                      <div key={h.id} className="bg-white/[0.01] border border-white/5 p-2.5 rounded-xl flex justify-between gap-4 items-center">
                        <div className="min-w-0">
                          <h5 className="font-serif font-bold text-white text-xs truncate">{h.title}</h5>
                          <p className="font-sans text-[9px] text-gray-500">{h.date}</p>
                        </div>
                        <button onClick={() => databaseService.deleteHistoryEvent(h.id)} className="text-gray-500 hover:text-rose-400 shrink-0">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* SUB-PANTALLA: CARTAS */}
              {activeSection === "letters" && (
                <motion.div key="letters-sec" initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -15 }} className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-serif text-lg font-bold text-white">Gestionar Cartas</h4>
                    <button onClick={() => setActiveSection("none")} className="text-xs text-rose-300 font-semibold hover:underline">Volver</button>
                  </div>

                  {/* Formulario rápido para añadir */}
                  <form onSubmit={handleAddLetter} className="space-y-2 bg-white/[0.02] border border-white/5 p-3 rounded-xl text-left">
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Ej: Si estás triste..."
                        value={newLetter.mood}
                        onChange={(e) => setNewLetter({ ...newLetter, mood: e.target.value })}
                        className="bg-white/[0.02] border border-white/10 text-white rounded-lg py-1.5 px-2 col-span-2 text-xs focus:outline-none focus:border-rose-500"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Emoji"
                        value={newLetter.emoji}
                        onChange={(e) => setNewLetter({ ...newLetter, emoji: e.target.value })}
                        className="bg-white/[0.02] border border-white/10 text-white rounded-lg py-1.5 px-2 text-center text-xs focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Título interior"
                      value={newLetter.title}
                      onChange={(e) => setNewLetter({ ...newLetter, title: e.target.value })}
                      className="w-full bg-white/[0.02] border border-white/10 text-white rounded-lg py-1.5 px-2.5 text-xs focus:outline-none focus:border-rose-500"
                    />
                    <textarea
                      required
                      placeholder="Escribe el contenido completo de tu hermosa carta..."
                      value={newLetter.content}
                      onChange={(e) => setNewLetter({ ...newLetter, content: e.target.value })}
                      rows={3}
                      className="w-full bg-white/[0.02] border border-white/10 text-white rounded-lg py-1.5 px-2.5 text-xs focus:outline-none focus:border-rose-500"
                    />
                    <div className="p-2 border border-white/5 rounded-lg bg-black/10 space-y-2">
                      <label className="flex items-center gap-2 text-[11px] text-gray-400 font-sans cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={newLetter.isLocked}
                          onChange={(e) => setNewLetter({ ...newLetter, isLocked: e.target.checked })}
                          className="rounded text-rose-500 bg-white/5 border-white/10 focus:ring-0 w-3.5 h-3.5"
                        />
                        ¿La carta requiere un acertijo/pregunta para abrirse?
                      </label>
                      {newLetter.isLocked && (
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <input
                            type="text"
                            placeholder="Pregunta secreta"
                            value={newLetter.unlockQuestion}
                            onChange={(e) => setNewLetter({ ...newLetter, unlockQuestion: e.target.value })}
                            className="bg-white/[0.02] border border-white/10 text-white rounded-lg py-1 px-2 text-[11px] focus:outline-none focus:border-rose-500"
                          />
                          <input
                            type="text"
                            placeholder="Respuesta secreta"
                            value={newLetter.unlockAnswer}
                            onChange={(e) => setNewLetter({ ...newLetter, unlockAnswer: e.target.value })}
                            className="bg-white/[0.02] border border-white/10 text-white rounded-lg py-1 px-2 text-[11px] focus:outline-none focus:border-rose-500"
                          />
                        </div>
                      )}
                    </div>
                    <button type="submit" className="w-full py-1.5 bg-rose-500 hover:bg-rose-400 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1">
                      <Plus className="w-3.5 h-3.5" /> Agregar Carta
                    </button>
                  </form>

                  <div className="space-y-2 max-h-[100px] overflow-y-auto pr-1.5 custom-scrollbar">
                    {appState.letters.map((l) => (
                      <div key={l.id} className="bg-white/[0.01] border border-white/5 p-2 rounded-xl flex justify-between gap-4 items-center">
                        <span className="font-serif text-white text-xs truncate">{l.mood}</span>
                        <button onClick={() => databaseService.deleteLetter(l.id)} className="text-gray-500 hover:text-rose-400 shrink-0">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* SUB-PANTALLA: CUPONES */}
              {activeSection === "coupons" && (
                <motion.div key="coupons-sec" initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -15 }} className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-serif text-lg font-bold text-white">Gestionar Cupones</h4>
                    <button onClick={() => setActiveSection("none")} className="text-xs text-rose-300 font-semibold hover:underline">Volver</button>
                  </div>

                  {/* Formulario rápido para añadir */}
                  <form onSubmit={handleAddCoupon} className="space-y-2 bg-white/[0.02] border border-white/5 p-3 rounded-xl text-left">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Ej: 1 Paseo a la playa"
                        value={newCoupon.title}
                        onChange={(e) => setNewCoupon({ ...newCoupon, title: e.target.value })}
                        className="bg-white/[0.02] border border-white/10 text-white rounded-lg py-1.5 px-2.5 text-xs focus:outline-none focus:border-rose-500"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Ej: Para cuando quieras sol"
                        value={newCoupon.description}
                        onChange={(e) => setNewCoupon({ ...newCoupon, description: e.target.value })}
                        className="bg-white/[0.02] border border-white/10 text-white rounded-lg py-1.5 px-2.5 text-xs focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 mb-1 font-sans">Icono de Material Symbol (ej: favorite, beach_access, cake, local_pizza)</label>
                      <input
                        type="text"
                        placeholder="volunteer_activism"
                        value={newCoupon.icon}
                        onChange={(e) => setNewCoupon({ ...newCoupon, icon: e.target.value })}
                        className="w-full bg-white/[0.02] border border-white/10 text-white rounded-lg py-1.5 px-2.5 text-xs focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <button type="submit" className="w-full py-1.5 bg-rose-500 hover:bg-rose-400 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1">
                      <Plus className="w-3.5 h-3.5" /> Agregar Cupón
                    </button>
                  </form>

                  <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1.5 custom-scrollbar">
                    {appState.coupons.map((c) => (
                      <div key={c.id} className="bg-white/[0.01] border border-white/5 p-2 rounded-xl flex justify-between gap-4 items-center">
                        <span className="font-serif text-white text-xs truncate">{c.title}</span>
                        <button onClick={() => databaseService.deleteCoupon(c.id)} className="text-gray-500 hover:text-rose-400 shrink-0">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* SUB-PANTALLA: TRIVIA */}
              {activeSection === "trivia" && (
                <motion.div key="trivia-sec" initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -15 }} className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-serif text-lg font-bold text-white">Gestionar Trivia</h4>
                    <button onClick={() => setActiveSection("none")} className="text-xs text-rose-300 font-semibold hover:underline">Volver</button>
                  </div>

                  {/* Formulario rápido para añadir */}
                  <form onSubmit={handleAddTrivia} className="space-y-2 bg-white/[0.02] border border-white/5 p-3 rounded-xl text-left">
                    <input
                      type="text"
                      required
                      placeholder="Pregunta: ¿Quién es mi jugador preferido?"
                      value={newTrivia.question}
                      onChange={(e) => setNewTrivia({ ...newTrivia, question: e.target.value })}
                      className="w-full bg-white/[0.02] border border-white/10 text-white rounded-lg py-1.5 px-2.5 text-xs focus:outline-none focus:border-rose-500"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Opción 1"
                        value={newTrivia.option1}
                        onChange={(e) => setNewTrivia({ ...newTrivia, option1: e.target.value })}
                        className="bg-white/[0.02] border border-white/10 text-white rounded-lg py-1.5 px-2.5 text-xs focus:outline-none focus:border-rose-500"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Opción 2"
                        value={newTrivia.option2}
                        onChange={(e) => setNewTrivia({ ...newTrivia, option2: e.target.value })}
                        className="bg-white/[0.02] border border-white/10 text-white rounded-lg py-1.5 px-2.5 text-xs focus:outline-none focus:border-rose-500"
                      />
                      <input
                        type="text"
                        placeholder="Opción 3 (Opcional)"
                        value={newTrivia.option3}
                        onChange={(e) => setNewTrivia({ ...newTrivia, option3: e.target.value })}
                        className="bg-white/[0.02] border border-white/10 text-white rounded-lg py-1.5 px-2.5 text-xs focus:outline-none focus:border-rose-500"
                      />
                      <input
                        type="text"
                        placeholder="Opción 4 (Opcional)"
                        value={newTrivia.option4}
                        onChange={(e) => setNewTrivia({ ...newTrivia, option4: e.target.value })}
                        className="bg-white/[0.02] border border-white/10 text-white rounded-lg py-1.5 px-2.5 text-xs focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 mb-1 font-sans">Opción correcta (Índice de 0 a 3, donde 0 es la Opción 1)</label>
                      <input
                        type="number"
                        min="0"
                        max="3"
                        required
                        value={newTrivia.correctAnswer}
                        onChange={(e) => setNewTrivia({ ...newTrivia, correctAnswer: parseInt(e.target.value) || 0 })}
                        className="w-full bg-white/[0.02] border border-white/10 text-white rounded-lg py-1 px-2 text-xs focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <button type="submit" className="w-full py-1.5 bg-rose-500 hover:bg-rose-400 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1">
                      <Plus className="w-3.5 h-3.5" /> Agregar Pregunta
                    </button>
                  </form>

                  <div className="space-y-2 max-h-[100px] overflow-y-auto pr-1.5 custom-scrollbar">
                    {appState.trivia.map((t) => (
                      <div key={t.id} className="bg-white/[0.01] border border-white/5 p-2 rounded-xl flex justify-between gap-4 items-center">
                        <span className="font-serif text-white text-xs truncate">{t.question}</span>
                        <button onClick={() => databaseService.deleteTriviaQuestion(t.id)} className="text-gray-500 hover:text-rose-400 shrink-0">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
