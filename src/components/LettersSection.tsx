import { useState, FormEvent } from "react";
import { Letter } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { Lock, Unlock, Mail, X, Check, HelpCircle } from "lucide-react";
import { databaseService } from "../lib/firebase";

interface LettersSectionProps {
  letters: Letter[];
}

export default function LettersSection({ letters }: LettersSectionProps) {
  const [activeLetter, setActiveLetter] = useState<Letter | null>(null);
  
  // Estado para la ventana de desbloqueo
  const [unlockingLetter, setUnlockingLetter] = useState<Letter | null>(null);
  const [answer, setAnswer] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleOpenLetter = (letter: Letter) => {
    if (letter.isLocked) {
      setUnlockingLetter(letter);
      setAnswer("");
      setErrorMsg("");
    } else {
      setActiveLetter(letter);
    }
  };

  const handleUnlockSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!unlockingLetter) return;

    if (unlockingLetter.isUnlockedByAnswer && unlockingLetter.unlockQuestion) {
      const cleanInput = answer.toLowerCase().trim();
      const cleanExpected = (unlockingLetter.unlockAnswer || "").toLowerCase().trim();

      if (cleanInput.includes(cleanExpected) || cleanExpected.includes(cleanInput)) {
        // Desbloquear de verdad en localStorage/Firebase
        databaseService.unlockLetter(unlockingLetter.id);
        
        // Abrir la carta
        const updatedLetter = { ...unlockingLetter, isLocked: false };
        setActiveLetter(updatedLetter);
        setUnlockingLetter(null);
      } else {
        setErrorMsg("La respuesta no parece correcta, mi amor. ¡Intenta de nuevo!");
      }
    } else {
      // Si está bloqueada pero no requiere respuesta (desbloqueo instantáneo con amor)
      databaseService.unlockLetter(unlockingLetter.id);
      const updatedLetter = { ...unlockingLetter, isLocked: false };
      setActiveLetter(updatedLetter);
      setUnlockingLetter(null);
    }
  };

  return (
    <div className="relative" id="letters-section">
      <div className="mb-8 text-center">
        <h2 className="font-serif text-3xl font-bold text-gray-100 mb-2">Cartas de Amor Ocultas</h2>
        <p className="font-sans text-xs text-gray-400 max-w-sm mx-auto">
          Un refugio para cada uno de tus momentos. Ábrelas solo cuando el corazón te lo pida.
        </p>
      </div>

      <div className="space-y-4 max-w-md mx-auto mb-10">
        {letters.map((letter) => (
          <div
            key={letter.id}
            onClick={() => handleOpenLetter(letter)}
            className={`glass-card rounded-2xl p-5 border-white/5 flex items-center justify-between gap-4 cursor-pointer hover:border-rose-500/20 transition-all ${
              letter.isLocked ? "bg-black/40" : "bg-white/[0.02]"
            }`}
          >
            <div className="flex items-center gap-4">
              <span className="text-3xl shrink-0">{letter.emoji}</span>
              <div>
                <span className="font-sans text-[10px] text-rose-300/60 uppercase tracking-widest font-semibold block mb-0.5">
                  ESTADO DE ÁNIMO
                </span>
                <h4 className="font-serif text-lg font-bold text-white transition-colors hover:text-rose-300">
                  {letter.mood}
                </h4>
              </div>
            </div>

            <div className="shrink-0">
              {letter.isLocked ? (
                <div className="w-9 h-9 rounded-full bg-black/50 text-gray-500 flex items-center justify-center border border-white/5">
                  <Lock className="w-4 h-4 text-rose-300/60" />
                </div>
              ) : (
                <div className="w-9 h-9 rounded-full bg-rose-500/10 text-rose-400 flex items-center justify-center border border-rose-500/10">
                  <Unlock className="w-4 h-4" />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Imagen clásica inferior */}
      <div className="max-w-md mx-auto glass-card rounded-2xl overflow-hidden border-white/5 relative group">
        <div className="aspect-[16/10] bg-black relative">
          <img
            src="https://images.unsplash.com/photo-1579202673506-ca3ce28943ef?q=80&w=1000&auto=format&fit=crop"
            alt="Sobre de cartas clásico"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-35 filter grayscale scale-105 group-hover:scale-100 transition-transform duration-1000"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
          <div className="absolute bottom-5 left-5 right-5">
            <span className="font-sans text-[10px] text-rose-300 uppercase tracking-widest font-bold block mb-1">
              Guardado para la eternidad
            </span>
            <p className="font-serif text-sm text-gray-300 italic">
              "Cada palabra es un fragmento de mi alma entregado a ti."
            </p>
          </div>
        </div>
      </div>

      {/* MODAL 1: Formulario de Desbloqueo */}
      <AnimatePresence>
        {unlockingLetter && (
          <div className="fixed inset-0 bg-black/90 z-[99] flex items-center justify-center p-4 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card rounded-2xl p-6 max-w-sm w-full border-white/10 relative shadow-2xl"
            >
              <button
                className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
                onClick={() => setUnlockingLetter(null)}
              >
                <X className="w-5 h-5" />
              </button>

              <div className="text-center mb-6 mt-2">
                <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto mb-3 border border-rose-500/15">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-xl font-bold text-white">Carta Protegida</h3>
                <p className="font-sans text-xs text-gray-400 mt-1">
                  Esta carta requiere un pequeño secreto entre nosotros para ser abierta.
                </p>
              </div>

              {unlockingLetter.isUnlockedByAnswer && unlockingLetter.unlockQuestion ? (
                <form onSubmit={handleUnlockSubmit} className="space-y-4">
                  <div className="bg-white/[0.01] border border-white/5 p-4 rounded-xl text-center">
                    <span className="font-sans text-[10px] text-rose-300 font-semibold uppercase flex items-center gap-1 justify-center mb-2">
                      <HelpCircle className="w-3.5 h-3.5" /> PREGUNTA CLAVE
                    </span>
                    <p className="font-serif text-base text-gray-200">
                      {unlockingLetter.unlockQuestion}
                    </p>
                  </div>

                  <div>
                    <input
                      type="text"
                      required
                      placeholder="Escribe la respuesta aquí..."
                      value={answer}
                      onChange={(e) => {
                        setAnswer(e.target.value);
                        setErrorMsg("");
                      }}
                      className="w-full bg-white/[0.02] border border-white/10 text-white rounded-xl py-3 px-4 text-sm font-sans placeholder-gray-500 focus:outline-none focus:border-rose-500/50 text-center"
                    />
                    {errorMsg && (
                      <p className="font-sans text-xs text-rose-400 text-center mt-2 font-medium">
                        {errorMsg}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-rose-500 hover:bg-rose-400 text-white font-sans text-xs font-semibold rounded-xl transition-all shadow-md shadow-rose-500/10 flex items-center justify-center gap-1.5"
                  >
                    Desbloquear con Amor
                  </button>
                </form>
              ) : (
                <div className="space-y-4 text-center">
                  <p className="font-sans text-gray-300 text-sm leading-relaxed px-2">
                    Esta carta contiene sentimientos súper profundos que te esperan. Desbloquéala ahora de forma instantánea.
                  </p>
                  <button
                    onClick={handleUnlockSubmit}
                    className="w-full py-3 bg-rose-500 hover:bg-rose-400 text-white font-sans text-xs font-semibold rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5"
                  >
                    <Unlock className="w-4 h-4" />
                    Abrir de inmediato
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: Visor de Carta Abierta */}
      <AnimatePresence>
        {activeLetter && (
          <div className="fixed inset-0 bg-black/95 z-[999] flex items-center justify-center p-4 backdrop-blur-lg overflow-y-auto">
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              transition={{ type: "spring", damping: 25 }}
              className="glass-card rounded-2xl max-w-md w-full border-rose-500/20 my-8 shadow-2xl relative overflow-hidden"
              style={{
                background: "linear-gradient(135deg, rgba(17, 20, 21, 0.95), rgba(12, 14, 16, 0.98))"
              }}
            >
              {/* Estilo decorativo superior */}
              <div className="h-2 w-full bg-rose-500"></div>

              {/* Botón Cerrar */}
              <button
                className="absolute top-6 right-6 text-gray-400 hover:text-white transition-colors bg-white/5 p-1.5 rounded-full border border-white/5 hover:border-white/10"
                onClick={() => setActiveLetter(null)}
              >
                <X className="w-4 h-4" />
              </button>

              <div className="p-8">
                {/* Cabecera de la carta */}
                <div className="text-center mb-8">
                  <span className="text-4xl block mb-2">{activeLetter.emoji}</span>
                  <span className="font-sans text-[10px] text-rose-300/70 uppercase tracking-widest font-bold">
                    Carta para: {activeLetter.mood}
                  </span>
                  <h3 className="font-serif text-3xl font-bold text-white mt-2">
                    {activeLetter.title}
                  </h3>
                  <div className="w-12 h-[1px] bg-rose-500/40 mx-auto mt-4"></div>
                </div>

                {/* Contenido de la carta (Tipografía Serif Literaria hermosa) */}
                <div className="font-serif text-base text-gray-200 leading-relaxed space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar text-justify italic">
                  {activeLetter.content.split("\n\n").map((paragraph, pIdx) => (
                    <p key={pIdx}>{paragraph}</p>
                  ))}
                </div>

                {/* Firma */}
                <div className="mt-8 pt-6 border-t border-white/5 flex justify-end">
                  <div className="text-right">
                    <span className="font-sans text-[10px] text-gray-500 uppercase tracking-widest block">
                      Con todo mi amor,
                    </span>
                    <span className="font-serif text-lg font-bold text-rose-300">
                      Tu eterno enamorado
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
