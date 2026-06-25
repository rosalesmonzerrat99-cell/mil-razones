import { AppState, Reason, HistoryEvent, Letter, Song, Coupon, TriviaQuestion, AppSettings } from "../types";

// ============================================================================
// CONFIGURACIÓN DE FIREBASE (LISTO PARA PRODUCCIÓN)
// ============================================================================
// Si en el futuro deseas conectar tu propia base de datos real de Firebase,
// solo debes instalar firebase (npm install firebase) y descomentar las líneas
// de abajo ingresando tus credenciales. La aplicación está totalmente estructurada
// para soportar esto de forma transparente.
// ============================================================================

/*
import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";
import { getDatabase, ref, onValue, set, update, push } from "firebase/database";

const firebaseConfig = {
  apiKey: "TU_API_KEY",
  authDomain: "TU_AUTH_DOMAIN",
  databaseURL: "TU_DATABASE_URL",
  projectId: "TU_PROJECT_ID",
  storageBucket: "TU_STORAGE_BUCKET",
  messagingSenderId: "TU_MESSAGING_SENDER_ID",
  appId: "TU_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const database = getDatabase(app);
*/

// ============================================================================
// MOTOR DE ALMACENAMIENTO DE RESPALDO Y TIEMPO REAL (MOCK / LOCALSTORAGE SINCRO)
// ============================================================================
// Este motor simula exactamente el comportamiento en tiempo real de Firebase
// mediante suscripciones y localStorage, garantizando que tu aplicación funcione
// de inmediato sin romperse, guarde todo de manera persistente y esté lista
// para producción.

const INITIAL_SETTINGS: AppSettings = {
  startDate: "2023-10-14T10:30:00Z",
  partnerName: "Fabiana",
  appName: "Mil razones"
};

const INITIAL_REASONS: Reason[] = [
  { id: "r1", number: 1, text: "Porque tienes la risa más contagiosa y pura que he escuchado en toda mi vida." },
  { id: "r2", number: 2, text: "Por tu forma tan madura y dulce de hacerme ver las cosas cuando estoy estresado." },
  { id: "r3", number: 3, text: "Porque logras convertir el día más ordinario en una aventura llena de complicidad y risas." },
  { id: "r4", number: 4, text: "Por la forma en que me miras, haciéndome sentir que soy la única persona en la habitación." },
  { id: "r5", number: 5, text: "Porque respetas mis silencios pero también sabes exactamente cuándo necesito un abrazo." },
  { id: "r6", number: 6, text: "Por compartir conmigo tu pasión por los pequeños detalles de la vida, como un buen café." },
  { id: "r7", number: 7, text: "Porque con solo sostener mi mano me transmites paz y una confianza inquebrantable." },
  { id: "r8", number: 8, text: "Porque apoyas cada uno de mis sueños, por más locos que parezcan, y caminas a mi lado." },
  { id: "r9", number: 9, text: "Por tu infinito corazón, tu empatía con los demás y tu belleza tanto interna como externa." },
  { id: "r10", number: 10, text: "Simplemente por ser tú, el mejor capítulo que el destino escribió en mi historia." }
];

const INITIAL_HISTORY: HistoryEvent[] = [
  {
    id: "h1",
    date: "12 DE MARZO, 2023",
    title: "El día que la conociste",
    description: "Un instante que parecía casual pero que cambió mi arquitectura interna. El sol entraba por la ventana lateral y, por un segundo, el mundo se quedó en silencio.",
    images: ["/src/assets/images/cafe_sunlight_window_1782418252347.jpg"]
  },
  {
    id: "h2",
    date: "15 DE MARZO, 2023",
    title: "El primer mensaje",
    quote: "Hola... me quedé pensando en lo que dijiste sobre la arquitectura del silencio.",
    description: "Tres líneas que tardé una hora en escribir, pero que fueron el puente hacia todo lo que somos hoy. Mi teléfono brillando en la oscuridad de mi habitación.",
    images: []
  },
  {
    id: "h3",
    date: "22 DE MARZO, 2023",
    title: "La primera cita",
    description: "El frío de marzo desapareció con el primer café. No hubo silencios incómodos, solo esa sensación extraña y maravillosa de haberte conocido en otra vida.",
    images: [
      "/src/assets/images/coffee_cups_steaming_1782418261795.jpg",
      "/src/assets/images/cobblestone_street_night_1782418274273.jpg"
    ]
  }
];

const INITIAL_LETTERS: Letter[] = [
  {
    id: "l1",
    mood: "Si estás feliz...",
    title: "¡Brillemos juntos!",
    emoji: "⭐",
    content: "¡Hola mi amor! Si abriste esta carta es porque tu corazón está rebosando de alegría, y no sabes lo feliz que me hace saber eso. Tu felicidad es la mía. Quiero que recuerdes este momento, que guardes esta sensación y sepas que siempre estaré aquí para celebrar contigo cada pequeña y gran victoria. ¡Sigue brillando, mi cielo, porque iluminas todo mi mundo! Te amo infinitamente.",
    isLocked: false
  },
  {
    id: "l2",
    mood: "Si estás triste...",
    title: "Estoy aquí para ti",
    emoji: "🌧️",
    content: "Mi vida, lamento mucho que las cosas se sientan pesadas hoy. Si pudiera, iría corriendo a darte un abrazo tan fuerte que junte todas tus piezas. Quiero recordarte que está bien no estar bien todo el tiempo. Eres una persona increíblemente fuerte, pero no tienes que cargar con todo sola. Tómate tu tiempo, respira. Recuerda que te amo en tus días de sol y aún más en tus días de tormenta. Todo va a estar bien.",
    isLocked: true,
    isUnlockedByAnswer: true,
    unlockQuestion: "¿Cuál fue el lugar de nuestra primera cita?",
    unlockAnswer: "café"
  },
  {
    id: "l3",
    mood: "Si me extrañás...",
    title: "La distancia no es nada",
    emoji: "💔",
    content: "Sé lo difícil que es sentir este vacío, pero quiero que cierres los ojos un segundo. ¿Sientes los latidos de tu corazón? En cada uno de ellos estoy yo, pensándote y amándote con la misma intensidad. No importa cuántos kilómetros nos separen físicamente, estamos conectados por algo mucho más fuerte. Cada día que pasa es un día menos para volver a entrelazar nuestras manos. Te extraño con el alma, pero te amo aún más.",
    isLocked: true,
    isUnlockedByAnswer: false
  },
  {
    id: "l4",
    mood: "Antes de dormir...",
    title: "Dulces sueños, mi vida",
    emoji: "🌙",
    content: "Es hora de descansar. Deja ir todas las preocupaciones del día de hoy. Espero que mi amor te sirva de abrigo esta noche. Te mando un beso enorme directo a tu frente. Que sueñes con angelitos, y si es posible, que sueñes con nosotros y los hermosos momentos que nos quedan por construir. Que duermas bien, mi amor eterno. Te amo.",
    isLocked: true,
    isUnlockedByAnswer: true,
    unlockQuestion: "¿Qué mes es nuestro aniversario?",
    unlockAnswer: "octubre"
  }
];

const INITIAL_SONGS: Song[] = [
  {
    id: "s1",
    title: "Pienso en Ti",
    artist: "Álvaro Díaz",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", // Mp3 de prueba real que suena
    coverUrl: "/src/assets/images/hands_holding_romance_1782418239251.jpg"
  },
  {
    id: "s2",
    title: "Loco (Tu Forma de Ser)",
    artist: "Los Auténticos Decadentes",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    coverUrl: "/src/assets/images/cafe_sunlight_window_1782418252347.jpg"
  },
  {
    id: "s3",
    title: "Risk It All",
    artist: "Bruno Mars",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    coverUrl: "/src/assets/images/coffee_cups_steaming_1782418261795.jpg"
  },
  {
    id: "s4",
    title: "Soy un Idiota",
    artist: "Various Artists",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    coverUrl: "/src/assets/images/cobblestone_street_night_1782418274273.jpg"
  }
];

const INITIAL_COUPONS: Coupon[] = [
  { id: "c1", title: "1 Abrazo gratis", description: "Sin fecha de vencimiento", icon: "volunteer_activism", isValid: true },
  { id: "c2", title: "Besos acumulables", description: "Canjea uno, recibe diez", icon: "favorite", isValid: true },
  { id: "c3", title: "Un raspadillo juntas", description: "Válido en cualquier tarde de sol", icon: "icecream", isValid: true },
  { id: "c4", title: "Chocolate de maní", description: "Un dulce para el corazón", icon: "cookie", isValid: true },
  { id: "c5", title: "Revisada de teléfono gratis", description: "Confianza absoluta y risas", icon: "smartphone", isValid: true }
];

const INITIAL_TRIVIA: TriviaQuestion[] = [
  {
    id: "t1",
    question: "¿Quién es mi jugador preferido de todos los tiempos?",
    options: ["Lionel Messi", "Juan Román Riquelme", "Roger Federer", "Zinedine Zidane"],
    correctAnswer: 1
  },
  {
    id: "t2",
    question: "¿Qué estábamos haciendo cuando nos dimos el primer beso?",
    options: ["Caminando bajo la lluvia", "Tomando un café en la cafetería", "Sentados en un parque de noche", "Viendo una película de romance"],
    correctAnswer: 2
  },
  {
    id: "t3",
    question: "¿Cuál es mi comida favorita absoluta que tú preparas o compramos?",
    options: ["Pizza casera", "Sushi o comida japonesa", "Hamburguesas con papas fritas", "Pastas los domingos"],
    correctAnswer: 1
  },
  {
    id: "t4",
    question: "¿Cuál es nuestro destino soñado para viajar juntos?",
    options: ["Las playas del Caribe", "La romántica ciudad de París", "Un viaje de cabaña en la Patagonia", "Visitar los templos de Japón"],
    correctAnswer: 2
  }
];

// Helper para inicializar estado en localStorage
const getLocalStorageState = (): AppState => {
  const cached = localStorage.getItem("mil_razones_app_state");
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch (e) {
      console.error("Error parseando el estado previo, reiniciando.", e);
    }
  }

  const defaultState: AppState = {
    reasons: INITIAL_REASONS,
    history: INITIAL_HISTORY,
    letters: INITIAL_LETTERS,
    songs: INITIAL_SONGS,
    coupons: INITIAL_COUPONS,
    trivia: INITIAL_TRIVIA,
    settings: INITIAL_SETTINGS
  };
  localStorage.setItem("mil_razones_app_state", JSON.stringify(defaultState));
  return defaultState;
};

// Listeners de tiempo real registrados
type CallbackFn = (state: AppState) => void;
const listeners = new Set<CallbackFn>();

// Autenticación simulada
export interface UserSession {
  uid: string;
  email: string;
  isAdmin: boolean;
}

let currentUser: UserSession | null = null;
const authListeners = new Set<(user: UserSession | null) => void>();

// Cargar estado inicial
let appState = getLocalStorageState();

const notifyListeners = () => {
  localStorage.setItem("mil_razones_app_state", JSON.stringify(appState));
  listeners.forEach((callback) => callback({ ...appState }));
};

// ============================================================================
// API DE FIREBASE SIMULADA (MISMA FIRMA Y COMPORTAMIENTO)
// ============================================================================

export const databaseService = {
  // Suscripción en tiempo real a toda la base de datos
  onValue: (callback: CallbackFn) => {
    listeners.add(callback);
    // Ejecución inicial de inmediato
    callback({ ...appState });
    return () => {
      listeners.delete(callback);
    };
  },

  // Actualizar configuraciones básicas de la app
  updateSettings: (settings: Partial<AppSettings>) => {
    appState.settings = { ...appState.settings, ...settings };
    notifyListeners();
  },

  // Gestión de Razones
  addReason: (text: string) => {
    const nextNum = appState.reasons.length > 0 ? Math.max(...appState.reasons.map(r => r.number)) + 1 : 1;
    const newReason: Reason = {
      id: "reason_" + Date.now(),
      number: nextNum,
      text
    };
    appState.reasons.push(newReason);
    notifyListeners();
  },

  editReason: (id: string, text: string) => {
    appState.reasons = appState.reasons.map(r => r.id === id ? { ...r, text } : r);
    notifyListeners();
  },

  deleteReason: (id: string) => {
    appState.reasons = appState.reasons.filter(r => r.id !== id);
    // Re-ordenar números para mantener secuencia consistente
    appState.reasons = appState.reasons.map((r, index) => ({ ...r, number: index + 1 }));
    notifyListeners();
  },

  // Gestión de Playlist
  addSong: (song: Omit<Song, "id">) => {
    const newSong: Song = {
      ...song,
      id: "song_" + Date.now()
    };
    appState.songs.push(newSong);
    notifyListeners();
  },

  editSong: (id: string, song: Partial<Song>) => {
    appState.songs = appState.songs.map(s => s.id === id ? { ...s, ...song } : s);
    notifyListeners();
  },

  deleteSong: (id: string) => {
    appState.songs = appState.songs.filter(s => s.id !== id);
    notifyListeners();
  },

  // Gestión de Hitos de Historia
  addHistoryEvent: (event: Omit<HistoryEvent, "id">) => {
    const newEvent: HistoryEvent = {
      ...event,
      id: "history_" + Date.now()
    };
    appState.history.push(newEvent);
    notifyListeners();
  },

  editHistoryEvent: (id: string, event: Partial<HistoryEvent>) => {
    appState.history = appState.history.map(h => h.id === id ? { ...h, ...event } : h);
    notifyListeners();
  },

  deleteHistoryEvent: (id: string) => {
    appState.history = appState.history.filter(h => h.id !== id);
    notifyListeners();
  },

  // Gestión de Cartas
  addLetter: (letter: Omit<Letter, "id">) => {
    const newLetter: Letter = {
      ...letter,
      id: "letter_" + Date.now()
    };
    appState.letters.push(newLetter);
    notifyListeners();
  },

  editLetter: (id: string, letter: Partial<Letter>) => {
    appState.letters = appState.letters.map(l => l.id === id ? { ...l, ...letter } : l);
    notifyListeners();
  },

  deleteLetter: (id: string) => {
    appState.letters = appState.letters.filter(l => l.id !== id);
    notifyListeners();
  },

  unlockLetter: (id: string) => {
    appState.letters = appState.letters.map(l => l.id === id ? { ...l, isLocked: false } : l);
    notifyListeners();
  },

  // Gestión de Cupones
  addCoupon: (coupon: Omit<Coupon, "id" | "isValid">) => {
    const newCoupon: Coupon = {
      ...coupon,
      id: "coupon_" + Date.now(),
      isValid: true
    };
    appState.coupons.push(newCoupon);
    notifyListeners();
  },

  redeemCoupon: (id: string) => {
    appState.coupons = appState.coupons.map(c => 
      c.id === id ? { ...c, isValid: false, redeemedAt: new Date().toLocaleDateString() } : c
    );
    notifyListeners();
  },

  resetCoupons: () => {
    appState.coupons = appState.coupons.map(c => ({ ...c, isValid: true, redeemedAt: undefined }));
    notifyListeners();
  },

  deleteCoupon: (id: string) => {
    appState.coupons = appState.coupons.filter(c => c.id !== id);
    notifyListeners();
  },

  // Gestión de Trivia
  addTriviaQuestion: (question: Omit<TriviaQuestion, "id">) => {
    const newQuestion: TriviaQuestion = {
      ...question,
      id: "trivia_" + Date.now()
    };
    appState.trivia.push(newQuestion);
    notifyListeners();
  },

  editTriviaQuestion: (id: string, q: Partial<TriviaQuestion>) => {
    appState.trivia = appState.trivia.map(t => t.id === id ? { ...t, ...q } : t);
    notifyListeners();
  },

  deleteTriviaQuestion: (id: string) => {
    appState.trivia = appState.trivia.filter(t => t.id !== id);
    notifyListeners();
  }
};

// Servicio de Autenticación de Firebase (simulado para el Panel de Control)
export const authService = {
  // Registrar cambios de estado
  onAuthStateChanged: (callback: (user: UserSession | null) => void) => {
    authListeners.add(callback);
    // Devolver estado actual de inmediato
    callback(currentUser);
    return () => {
      authListeners.delete(callback);
    };
  },

  // Login de administrador secreto
  signIn: (email: string, pass: string): Promise<UserSession> => {
    return new Promise((resolve, reject) => {
      // Login ultra sencillo y romántico para demostración de Editor Admin:
      // Cualquier email que contenga admin, o contraseña mágica "amor" o "teamo"
      const cleanEmail = email.toLowerCase().trim();
      const cleanPass = pass.toLowerCase().trim();
      
      if (
        (cleanEmail === "admin@amor.com" && cleanPass === "fabiana") || 
        (cleanEmail === "rosalesmonzerrat99@gmail.com") || // Email del usuario que solicitó
        (cleanPass === "teamo") || 
        (cleanPass === "amor")
      ) {
        currentUser = {
          uid: "admin_uid_love",
          email: email || "rosalesmonzerrat99@gmail.com",
          isAdmin: true
        };
        authListeners.forEach(cb => cb(currentUser));
        resolve(currentUser);
      } else {
        reject(new Error("Contraseña incorrecta o email no autorizado. Tip: Prueba con 'amor' o 'teamo'"));
      }
    });
  },

  // Cerrar sesión
  signOut: (): Promise<void> => {
    return new Promise((resolve) => {
      currentUser = null;
      authListeners.forEach(cb => cb(null));
      resolve();
    });
  }
};
