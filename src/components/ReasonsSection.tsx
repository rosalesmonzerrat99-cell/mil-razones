import { useState } from "react";
import { Reason, Coupon, TriviaQuestion } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { Heart, Gift, Sparkles, HelpCircle, Check, RotateCcw, AlertCircle, Award } from "lucide-react";
import { databaseService } from "../lib/firebase";

interface ReasonsSectionProps {
  reasons: Reason[];
  coupons: Coupon[];
  trivia: TriviaQuestion[];
}

type TabType = "tocame" | "cupones" | "trivia" | "lista";

export default function ReasonsSection({ reasons, coupons, trivia }: ReasonsSectionProps) {
  const [activeTab, setActiveTab] = useState<TabType>("tocame");
  
  // Estado para el botón "Tócame"
  const [currentReason, setCurrentReason] = useState<Reason | null>(null);
  const [isRevealing, setIsRevealing] = useState(false);

  // Estado para la Trivia
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showTriviaResult, setShowTriviaResult] = useState(false);

  // Acción de presionar "Tócame"
  const handleRevealReason = () => {
    setIsRevealing(true);
    setCurrentReason(null);
    
    setTimeout(() => {
      if (reasons.length > 0) {
        const randomIndex = Math.floor(Math.random() * reasons.length);
        setCurrentReason(reasons[randomIndex]);
      }
      setIsRevealing(false);
    }, 1200);
  };

  // Acción para canjear cupón
  const handleRedeemCoupon = (couponId: string) => {
    databaseService.redeemCoupon(couponId);
  };

  const handleResetCoupons = () => {
    if (confirm("¿Segura que deseas restaurar todos tus cupones de sorpresa?")) {
      databaseService.resetCoupons();
    }
  };

  // Responder pregunta de trivia
  const handleAnswerTrivia = (optionIdx: number) => {
    if (isAnswered) return;
    setSelectedAnswer(optionIdx);
    setIsAnswered(true);

    const isCorrect = optionIdx === trivia[currentQuestionIdx].correctAnswer;
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
  };

  const handleNextTriviaQuestion = () => {
    setSelectedAnswer(null);
    setIsAnswered(false);
    
    if (currentQuestionIdx < trivia.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
    } else {
      setShowTriviaResult(true);
    }
  };

  const handleRestartTrivia = () => {
    setCurrentQuestionIdx(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setScore(0);
    setShowTriviaResult(false);
  };

  return (
    <div className="relative" id="reasons-hub">
      {/* Pestañas superiores minimalistas del Hub de Razones */}
      <div className="flex justify-center p-1 bg-white/[0.03] rounded-xl border border-white/5 mb-8 overflow-x-auto gap-1">
        <button
          onClick={() => setActiveTab("tocame")}
          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
            activeTab === "tocame"
              ? "bg-rose-500 text-white shadow-md"
              : "text-gray-400 hover:text-white hover:bg-white/[0.02]"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Descubrir
        </button>
        <button
          onClick={() => setActiveTab("lista")}
          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
            activeTab === "lista"
              ? "bg-rose-500 text-white shadow-md"
              : "text-gray-400 hover:text-white hover:bg-white/[0.02]"
          }`}
        >
          <Heart className="w-3.5 h-3.5" />
          Todas las razones
        </button>
        <button
          onClick={() => setActiveTab("cupones")}
          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
            activeTab === "cupones"
              ? "bg-rose-500 text-white shadow-md"
              : "text-gray-400 hover:text-white hover:bg-white/[0.02]"
          }`}
        >
          <Gift className="w-3.5 h-3.5" />
          Cupones
        </button>
        <button
          onClick={() => setActiveTab("trivia")}
          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
            activeTab === "trivia"
              ? "bg-rose-500 text-white shadow-md"
              : "text-gray-400 hover:text-white hover:bg-white/[0.02]"
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          Trivia
        </button>
      </div>

      <AnimatePresence mode="wait">
        {/* TAB 1: TÓCAME / REVELADOR */}
        {activeTab === "tocame" && (
          <motion.div
            key="tocame-tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="text-center flex flex-col items-center justify-center min-h-[450px] relative px-4"
          >
            {!currentReason && !isRevealing ? (
              <div className="flex flex-col items-center">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleRevealReason}
                  className="w-48 h-48 rounded-full bg-rose-600 hover:bg-rose-500 flex flex-col items-center justify-center text-white font-serif text-2xl font-bold shadow-[0_0_50px_rgba(225,29,72,0.4)] border-4 border-rose-400 cursor-pointer relative overflow-hidden group transition-colors"
                  id="btn-tocame"
                >
                  {/* Destello de fondo */}
                  <div className="absolute inset-0 bg-white/20 scale-y-0 group-hover:scale-y-100 origin-bottom transition-transform duration-500"></div>
                  
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                    className="relative z-10 flex flex-col items-center"
                  >
                    <span className="material-symbols-outlined text-[44px] mb-2 text-white">touch_app</span>
                    <span>Tócame</span>
                  </motion.div>
                </motion.button>
                <p className="mt-8 font-sans text-xs uppercase tracking-widest text-rose-300/60 font-semibold" id="txt-tocame-desc">
                  Descubre por qué eres especial hoy
                </p>
              </div>
            ) : isRevealing ? (
              <div className="flex flex-col items-center justify-center space-y-6">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-4 border-rose-500/10 border-t-rose-500 animate-spin"></div>
                  <Heart className="w-6 h-6 text-rose-500 absolute inset-0 m-auto animate-pulse" />
                </div>
                <p className="font-serif italic text-rose-200 text-lg">
                  Buscando en mi corazón...
                </p>
              </div>
            ) : (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="glass-card rounded-2xl p-8 border-rose-500/20 max-w-md w-full shadow-2xl relative"
                id="revealed-card"
              >
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-rose-500 rounded-full flex items-center justify-center border-4 border-black shadow-lg">
                  <Heart className="w-5 h-5 text-white fill-white animate-bounce" />
                </div>
                
                <span className="font-sans text-[10px] uppercase tracking-widest text-rose-300 font-bold block mt-4 mb-2">
                  Razón Especial #{currentReason?.number}
                </span>

                <p className="font-serif text-xl leading-relaxed text-white my-6">
                  "{currentReason?.text}"
                </p>

                <div className="flex gap-3 justify-center">
                  <button
                    onClick={handleRevealReason}
                    className="flex items-center gap-1.5 px-4 py-2 bg-rose-500 hover:bg-rose-400 text-white font-sans text-xs font-semibold rounded-xl transition-all active:scale-95 shadow-md shadow-rose-500/20"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Otra razón
                  </button>
                  <button
                    onClick={() => setCurrentReason(null)}
                    className="flex items-center gap-1.5 px-4 py-2 bg-white/[0.05] hover:bg-white/[0.1] text-gray-300 hover:text-white font-sans text-xs font-semibold rounded-xl transition-all border border-white/5"
                  >
                    Cerrar
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* TAB 2: TODAS LAS RAZONES */}
        {activeTab === "lista" && (
          <motion.div
            key="lista-tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-4 max-w-md mx-auto"
          >
            <div className="text-center mb-6">
              <h3 className="font-serif text-2xl font-bold text-white flex items-center justify-center gap-2">
                <Heart className="w-6 h-6 text-rose-500 fill-rose-500" />
                Mis Razones para Amarte
              </h3>
              <p className="font-sans text-xs text-gray-400 mt-1">
                Total registrado: {reasons.length} razones de amor puro.
              </p>
            </div>

            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1.5 custom-scrollbar">
              {reasons.map((reason) => (
                <div
                  key={reason.id}
                  className="glass-card rounded-xl p-4 border-white/5 flex gap-4 items-start hover:border-rose-500/20 transition-colors"
                >
                  <span className="font-serif text-rose-300 font-bold text-lg shrink-0 w-8 h-8 rounded-full bg-rose-500/10 flex items-center justify-center border border-rose-500/10">
                    {reason.number}
                  </span>
                  <p className="font-sans text-sm text-gray-200 leading-relaxed pt-1">
                    {reason.text}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* TAB 3: CUPONES DE SORPRESAS */}
        {activeTab === "cupones" && (
          <motion.div
            key="cupones-tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6 max-w-md mx-auto"
            id="coupons-container"
          >
            <div className="text-center">
              <h3 className="font-serif text-3xl font-bold text-white mb-2">Cupones de Sorpresas</h3>
              <p className="font-sans text-xs text-gray-400">
                Pequeños gestos para grandes momentos. Canjéalos cuando más los necesites.
              </p>
            </div>

            <div className="space-y-4">
              {coupons.map((coupon) => (
                <div
                  key={coupon.id}
                  className={`glass-card rounded-2xl p-5 border-white/5 flex items-center justify-between gap-4 relative overflow-hidden transition-all ${
                    !coupon.isValid ? "opacity-60 saturate-50" : ""
                  }`}
                >
                  {/* Barra de estado */}
                  <div className={`absolute top-0 left-0 w-1.5 h-full ${coupon.isValid ? "bg-rose-500" : "bg-gray-600"}`}></div>

                  <div className="pl-2">
                    <span className="font-sans text-[10px] text-rose-300/60 uppercase tracking-widest font-semibold block mb-1">
                      VALE POR:
                    </span>
                    <h4 className="font-serif text-lg font-bold text-white">{coupon.title}</h4>
                    <p className="font-sans text-xs text-gray-400 mt-1 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[14px]">{coupon.isValid ? "confirmation_number" : "cancel"}</span>
                      {coupon.isValid ? coupon.description : `Canjeado el ${coupon.redeemedAt}`}
                    </p>
                  </div>

                  <div className="shrink-0">
                    {coupon.isValid ? (
                      <button
                        onClick={() => handleRedeemCoupon(coupon.id)}
                        className="w-10 h-10 rounded-full bg-rose-500/10 hover:bg-rose-500 text-rose-300 hover:text-white flex items-center justify-center transition-all border border-rose-500/20 active:scale-95 cursor-pointer shadow-md shadow-rose-500/5"
                        title="Canjear Cupón"
                      >
                        <span className="material-symbols-outlined text-lg">{coupon.icon || "volunteer_activism"}</span>
                      </button>
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gray-800 text-gray-500 flex items-center justify-center border border-gray-700">
                        <Check className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {coupons.some(c => !c.isValid) && (
              <div className="text-center pt-4">
                <button
                  onClick={handleResetCoupons}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-white/[0.03] hover:bg-white/[0.08] text-gray-400 hover:text-white font-sans text-xs font-semibold rounded-xl border border-white/5 transition-all"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restaurar cupones
                </button>
              </div>
            )}
          </motion.div>
        )}

        {/* TAB 4: JUEGO DE TRIVIA */}
        {activeTab === "trivia" && (
          <motion.div
            key="trivia-tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="max-w-md mx-auto"
            id="trivia-container"
          >
            {trivia.length === 0 ? (
              <div className="text-center py-12 glass-card rounded-2xl p-8 border-white/5">
                <AlertCircle className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                <h3 className="font-serif text-lg text-white font-bold">No hay preguntas de trivia</h3>
                <p className="font-sans text-xs text-gray-400 mt-2">
                  Añade algunas desde el Panel de Control para jugar.
                </p>
              </div>
            ) : showTriviaResult ? (
              <motion.div
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
                className="text-center glass-card rounded-2xl p-8 border-white/5 relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-rose-500/5 blur-[80px] pointer-events-none rounded-full"></div>
                <Award className="w-16 h-16 text-rose-400 mx-auto mb-4 animate-bounce" />
                
                <h3 className="font-serif text-3xl font-bold text-white mb-2">¡Examen Terminado!</h3>
                <p className="font-sans text-sm text-gray-400 mb-6">
                  Aquí tienes tu resultado de complicidad romántica:
                </p>

                <div className="inline-flex flex-col items-center bg-white/[0.02] py-4 px-8 rounded-2xl border border-white/5 mb-8">
                  <span className="font-serif text-5xl font-extrabold text-rose-300">
                    {score} / {trivia.length}
                  </span>
                  <span className="font-sans text-[10px] text-gray-400 uppercase tracking-widest mt-1">
                    Respuestas correctas
                  </span>
                </div>

                <p className="font-sans text-gray-200 text-sm italic mb-8 px-4">
                  {score === trivia.length 
                    ? "¡Espectacular! Nos conocemos de una forma increíble. Eres mi alma gemela. 💖"
                    : score >= trivia.length / 2 
                    ? "¡Vas muy bien amor! Prestamos mucha atención a los detalles importantes. Te amo. 💕"
                    : "¡Uy amor! Creo que necesitamos agendar un cafecito para charlar y recordarnos detalles bellos. 😉"}
                </p>

                <button
                  onClick={handleRestartTrivia}
                  className="flex items-center gap-1.5 px-5 py-2.5 bg-rose-500 hover:bg-rose-400 text-white font-sans text-xs font-semibold rounded-xl mx-auto shadow-md transition-all active:scale-95"
                >
                  <RotateCcw className="w-4 h-4" />
                  Jugar otra vez
                </button>
              </motion.div>
            ) : (
              <div className="space-y-6">
                <div className="text-center">
                  <h3 className="font-serif text-3xl font-bold text-white mb-2">¿Cuánto conocés a tu Amor?</h3>
                  <p className="font-sans text-xs text-gray-400">
                    Un pequeño examen para ver si prestás atención a los detalles que importan.
                  </p>
                </div>

                {/* Barra de progreso */}
                <div>
                  <div className="flex justify-between items-center text-xs text-gray-400 font-medium mb-2 font-sans">
                    <span>Pregunta {currentQuestionIdx + 1} de {trivia.length}</span>
                    <span>{Math.round(((currentQuestionIdx) / trivia.length) * 100)}% completado</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/[0.05] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-rose-500 rounded-full transition-all duration-300"
                      style={{ width: `${((currentQuestionIdx + 1) / trivia.length) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* Tarjeta de Pregunta */}
                <div className="glass-card rounded-2xl p-6 border-white/5 relative overflow-hidden text-center min-h-[140px] flex items-center justify-center">
                  <h4 className="font-serif text-xl leading-relaxed text-white font-bold">
                    {trivia[currentQuestionIdx].question}
                  </h4>
                </div>

                {/* Lista de Opciones */}
                <div className="space-y-3">
                  {trivia[currentQuestionIdx].options.map((option, idx) => {
                    let btnClass = "bg-white/[0.02] border-white/5 text-gray-200 hover:bg-white/[0.06] hover:border-white/10";
                    
                    if (isAnswered) {
                      if (idx === trivia[currentQuestionIdx].correctAnswer) {
                        btnClass = "bg-green-500/20 border-green-500 text-green-300";
                      } else if (idx === selectedAnswer) {
                        btnClass = "bg-rose-500/20 border-rose-500 text-rose-300";
                      } else {
                        btnClass = "bg-white/[0.01] border-white/5 text-gray-500 opacity-60";
                      }
                    }

                    return (
                      <button
                        key={idx}
                        disabled={isAnswered}
                        onClick={() => handleAnswerTrivia(idx)}
                        className={`w-full text-left p-4 rounded-xl border text-sm font-sans transition-all active:scale-[0.99] flex items-center justify-between gap-4 ${btnClass}`}
                      >
                        <span>{option}</span>
                        {isAnswered && idx === trivia[currentQuestionIdx].correctAnswer && (
                          <Check className="w-4 h-4 text-green-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Botón Siguiente */}
                {isAnswered && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <button
                      onClick={handleNextTriviaQuestion}
                      className="w-full py-3 bg-rose-500 hover:bg-rose-400 text-white font-sans text-xs font-semibold rounded-xl transition-all active:scale-95 shadow-md shadow-rose-500/10 flex items-center justify-center gap-1.5"
                    >
                      {currentQuestionIdx < trivia.length - 1 ? "Siguiente Pregunta" : "Ver Resultados"}
                    </button>
                  </motion.div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
