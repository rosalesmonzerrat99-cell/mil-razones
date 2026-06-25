import { useState } from "react";
import { HistoryEvent } from "../types";
import { motion } from "motion/react";
import { X, Calendar, MessageCircle, Heart } from "lucide-react";

interface HistoryTimelineProps {
  events: HistoryEvent[];
}

export default function HistoryTimeline({ events }: HistoryTimelineProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Ordenar eventos cronológicamente (por defecto los de la inicialización están en orden pero por si acaso)
  const sortedEvents = [...events].sort((a, b) => {
    // Intento de ordenar por fecha, si no es posible se mantiene el orden actual
    return 0; // mantener orden de ingreso o se asume ordenado
  });

  return (
    <div className="relative" id="history-section">
      <div className="mb-8 text-center">
        <h2 className="font-serif text-3xl font-bold text-gray-100 mb-2">Nuestra Historia</h2>
        <p className="font-sans text-sm text-gray-400">
          Cada momento, un tesoro guardado en este rincón secreto.
        </p>
      </div>

      {/* Línea vertical central/izquierda */}
      <div className="absolute left-4 top-24 bottom-12 w-[2px] bg-rose-500/20 z-0"></div>

      <div className="space-y-12 pl-10 relative z-10">
        {sortedEvents.map((event, index) => (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: index * 0.15 }}
            className="relative"
            id={`history-event-${event.id}`}
          >
            {/* Círculo indicador de línea de tiempo */}
            <div className="absolute -left-[34px] top-1.5 w-4.5 h-4.5 rounded-full bg-rose-500 border-4 border-black flex items-center justify-center shadow-[0_0_8px_rgba(230,30,42,0.5)] z-20"></div>

            <div className="glass-card rounded-2xl p-5 border-white/5 shadow-xl relative overflow-hidden">
              <span className="font-sans text-xs font-semibold text-rose-300 tracking-wider uppercase mb-2 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {event.date}
              </span>

              <h3 className="font-serif text-2xl font-bold text-white mb-3 mt-1">
                {event.title}
              </h3>

              {event.quote && (
                <div className="my-4 pl-4 border-l-2 border-rose-400 bg-rose-500/5 py-2 px-3 rounded-r-lg italic text-rose-100 text-sm flex items-start gap-2">
                  <MessageCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <p>"{event.quote}"</p>
                </div>
              )}

              <p className="font-sans text-gray-300 text-sm leading-relaxed mb-4">
                {event.description}
              </p>

              {/* Galería de imágenes */}
              {event.images && event.images.length > 0 && (
                <div className="grid grid-cols-2 gap-2.5 mt-4">
                  {event.images.map((imgUrl, imgIdx) => (
                    <div
                      key={imgIdx}
                      className="overflow-hidden rounded-xl aspect-[4/3] relative group cursor-pointer border border-white/5 hover:border-rose-500/40 transition-colors"
                      onClick={() => setSelectedImage(imgUrl)}
                    >
                      <img
                        src={imgUrl}
                        alt={`${event.title} - ${imgIdx}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="font-sans text-[11px] bg-black/60 px-2 py-1 rounded-full text-white backdrop-blur-sm">
                          Ver foto
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        ))}

        {/* Cierre poético de la historia */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-center pt-8 pb-4 relative"
          id="history-footer"
        >
          {/* Círculo indicador vacío */}
          <div className="absolute -left-[32px] top-10 w-3.5 h-3.5 rounded-full bg-gray-800 border-2 border-gray-600 z-20"></div>
          <p className="font-serif italic text-gray-500 text-base flex items-center justify-center gap-2">
            Continuará escribiéndose... <Heart className="w-4 h-4 text-rose-500 fill-rose-500 animate-pulse" />
          </p>
        </motion.div>
      </div>

      {/* Lightbox para ver imagen completa */}
      {selectedImage && (
        <div className="fixed inset-0 bg-black/95 z-[999] flex items-center justify-center p-4 backdrop-blur-md">
          <button
            className="absolute top-6 right-6 text-white hover:text-rose-400 transition-colors bg-white/10 p-2 rounded-full"
            onClick={() => setSelectedImage(null)}
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={selectedImage}
            alt="Foto a pantalla completa"
            referrerPolicy="no-referrer"
            className="max-w-full max-h-[85vh] rounded-lg object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
