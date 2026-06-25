import { useState, useEffect, useRef, ChangeEvent } from "react";
import { Song } from "../types";
import { motion } from "motion/react";
import { Play, Pause, SkipForward, SkipBack, Shuffle, Volume2, ListMusic } from "lucide-react";

interface PlaylistSectionProps {
  songs: Song[];
}

export default function PlaylistSection({ songs }: PlaylistSectionProps) {
  const [currentSongIdx, setCurrentSongIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeSong = songs[currentSongIdx] || null;

  // Inicializar o cambiar de canción
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }

    if (activeSong) {
      audioRef.current = new Audio(activeSong.url);
      audioRef.current.volume = isMuted ? 0 : 0.4;
      
      // Manejadores de eventos de audio
      audioRef.current.addEventListener("timeupdate", () => {
        if (audioRef.current) {
          setCurrentTime(audioRef.current.currentTime);
        }
      });

      audioRef.current.addEventListener("loadedmetadata", () => {
        if (audioRef.current) {
          setDuration(audioRef.current.duration);
        }
      });

      audioRef.current.addEventListener("ended", () => {
        handleNext();
      });

      if (isPlaying) {
        audioRef.current.play().catch(e => {
          console.log("Audio play prevented, requires user interaction first:", e);
          setIsPlaying(false);
        });
      }
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [currentSongIdx]);

  // Manejar Play/Pause
  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(e => {
        console.error("No se pudo iniciar el audio:", e);
      });
    }
  };

  // Cambiar canción al hacer clic directo
  const handleSelectSong = (index: number) => {
    if (index === currentSongIdx) {
      togglePlay();
    } else {
      setCurrentSongIdx(index);
      setIsPlaying(true);
    }
  };

  const handleNext = () => {
    if (songs.length === 0) return;
    const nextIdx = (currentSongIdx + 1) % songs.length;
    setCurrentSongIdx(nextIdx);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    if (songs.length === 0) return;
    const prevIdx = (currentSongIdx - 1 + songs.length) % songs.length;
    setCurrentSongIdx(prevIdx);
    setIsPlaying(true);
  };

  const handleShuffle = () => {
    if (songs.length <= 1) return;
    let randomIdx;
    do {
      randomIdx = Math.floor(Math.random() * songs.length);
    } while (randomIdx === currentSongIdx);
    
    setCurrentSongIdx(randomIdx);
    setIsPlaying(true);
  };

  const handleSeek = (e: ChangeEvent<HTMLInputElement>) => {
    if (!audioRef.current) return;
    const seekTime = parseFloat(e.target.value);
    audioRef.current.currentTime = seekTime;
    setCurrentTime(seekTime);
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    audioRef.current.volume = nextMute ? 0 : 0.4;
  };

  const formatTime = (timeInSecs: number) => {
    const minutes = Math.floor(timeInSecs / 60);
    const seconds = Math.floor(timeInSecs % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  return (
    <div className="relative" id="playlist-section">
      {activeSong && (
        <div className="max-w-md mx-auto space-y-8">
          {/* Tarjeta de portada con disco o imagen rotativa */}
          <div className="relative flex flex-col items-center">
            <motion.div
              animate={{ rotate: isPlaying ? 360 : 0 }}
              transition={{ repeat: Infinity, duration: 25, ease: "linear" }}
              className="w-64 h-64 rounded-2xl overflow-hidden shadow-2xl border-2 border-white/5 relative group"
              id="album-cover-container"
            >
              <img
                src={activeSong.coverUrl || "/src/assets/images/hands_holding_romance_1782418239251.jpg"}
                alt="Portada del álbum"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover select-none"
              />
              {/* Overlay suave */}
              <div className="absolute inset-0 bg-black/10"></div>
            </motion.div>

            {/* Títulos */}
            <div className="text-center mt-6">
              <h3 className="font-serif text-2xl font-bold text-white mb-1" id="song-title">
                {activeSong.title}
              </h3>
              <p className="font-sans text-sm text-rose-300 font-semibold uppercase tracking-wider" id="song-artist">
                {activeSong.artist}
              </p>

              {/* Animación del ecualizador */}
              <div className="flex items-center justify-center gap-1 mt-4 h-5">
                {isPlaying ? (
                  <span className="font-sans text-[10px] text-rose-400 font-bold tracking-widest uppercase flex items-center gap-2">
                    <span className="flex gap-[3px] h-3 items-end">
                      <span className="w-[3px] bg-rose-500 animate-[pulse_1.2s_infinite] h-full rounded-full"></span>
                      <span className="w-[3px] bg-rose-500 animate-[pulse_0.8s_infinite] h-2/3 rounded-full"></span>
                      <span className="w-[3px] bg-rose-500 animate-[pulse_1.5s_infinite] h-full rounded-full"></span>
                      <span className="w-[3px] bg-rose-500 animate-[pulse_1s_infinite] h-1/2 rounded-full"></span>
                    </span>
                    REPRODUCIENDO
                  </span>
                ) : (
                  <span className="font-sans text-[10px] text-gray-500 uppercase tracking-widest">
                    Pausado
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Barra de Progreso y Tiempos */}
          <div className="space-y-2">
            <div className="flex justify-between text-[11px] text-gray-500 font-sans font-medium">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration || 204)}</span> {/* Fallback visual */}
            </div>
            <input
              type="range"
              min="0"
              max={duration || 100}
              value={currentTime}
              onChange={handleSeek}
              className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-rose-500 focus:outline-none focus:ring-0"
              id="progress-slider"
            />
          </div>

          {/* Controles de Reproducción */}
          <div className="flex items-center justify-between px-6">
            <button
              onClick={handleShuffle}
              className="text-gray-400 hover:text-rose-300 transition-colors active:scale-95 cursor-pointer"
              title="Mezclar"
            >
              <Shuffle className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-6">
              <button
                onClick={handlePrev}
                className="text-gray-300 hover:text-white transition-colors active:scale-90 cursor-pointer"
                title="Anterior"
              >
                <SkipBack className="w-6 h-6 fill-current" />
              </button>

              <button
                onClick={togglePlay}
                className="w-14 h-14 bg-rose-500 hover:bg-rose-400 text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-rose-500/20 transition-all active:scale-95 cursor-pointer"
                title={isPlaying ? "Pausar" : "Reproducir"}
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6 fill-current" />
                ) : (
                  <Play className="w-6 h-6 fill-current ml-1" />
                )}
              </button>

              <button
                onClick={handleNext}
                className="text-gray-300 hover:text-white transition-colors active:scale-90 cursor-pointer"
                title="Siguiente"
              >
                <SkipForward className="w-6 h-6 fill-current" />
              </button>
            </div>

            <button
              onClick={toggleMute}
              className={`${isMuted ? "text-rose-400" : "text-gray-400"} hover:text-white transition-colors active:scale-95 cursor-pointer`}
              title={isMuted ? "Activar Sonido" : "Silenciar"}
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>

          {/* Lista de Canciones */}
          <div className="space-y-4 pt-6 border-t border-white/5">
            <div className="flex justify-between items-center px-1">
              <span className="font-serif text-lg font-bold text-white flex items-center gap-2">
                <ListMusic className="w-5 h-5 text-rose-400" />
                Nuestra Música
              </span>
              <button
                onClick={handleShuffle}
                className="font-sans text-[11px] text-rose-300 uppercase tracking-widest font-bold flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Mezclar
              </button>
            </div>

            <div className="space-y-3" id="song-list-container">
              {songs.map((song, idx) => {
                const isCurrent = idx === currentSongIdx;
                
                return (
                  <div
                    key={song.id}
                    onClick={() => handleSelectSong(idx)}
                    className={`glass-card rounded-xl p-3 border-white/5 flex items-center justify-between gap-4 cursor-pointer transition-all hover:border-rose-500/20 ${
                      isCurrent
                        ? "bg-rose-500/10 border-rose-500/30 shadow-[inset_0_0_12px_rgba(230,30,42,0.05)]"
                        : "bg-white/[0.01]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Portada en miniatura o icono de vinilo */}
                      <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-white/5 relative">
                        <img
                          src={song.coverUrl || "/src/assets/images/hands_holding_romance_1782418239251.jpg"}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        {isCurrent && isPlaying && (
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping"></span>
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <h4 className={`font-serif text-sm font-bold truncate ${isCurrent ? "text-rose-300" : "text-white"}`}>
                          {song.title}
                        </h4>
                        <p className="font-sans text-xs text-gray-400 truncate">
                          {song.artist}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 pr-1">
                      {isCurrent && isPlaying ? (
                        <span className="flex gap-[2px] h-3 items-end">
                          <span className="w-[2px] bg-rose-400 animate-[pulse_1s_infinite] h-full rounded-full"></span>
                          <span className="w-[2px] bg-rose-400 animate-[pulse_0.6s_infinite] h-2/3 rounded-full"></span>
                          <span className="w-[2px] bg-rose-400 animate-[pulse_1.2s_infinite] h-1/2 rounded-full"></span>
                        </span>
                      ) : (
                        <Play className={`w-4 h-4 ${isCurrent ? "text-rose-400" : "text-gray-500"}`} />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
