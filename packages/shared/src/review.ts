
/**
 * Aceptamos únicamente enteros del 1-5 como rating
 */
export type ReviewRating = 1 | 2 | 3 | 4 | 5;
/**
 * Objeto sobre el cuál se deja la reseña
 */
export type ReviewTargetType = 'event' | 'album' | 'track';

/**
 * Objetivo de un resumen de IA. Además de las reseñas directas (evento,
 * álbum, canción), un artista agrupa las reseñas de sus últimos eventos.
 */
export type ReviewSummaryTargetType = ReviewTargetType | 'artist';

/**
 * Nº de eventos pasados del artista cuyas reseñas alimentan su resumen.
 */
export const ARTIST_SUMMARY_EVENT_LIMIT = 5;
/**
 * Entidad de Reseña polimórfica (reflejo de la base de datos) | Un review general para cada objeto reseñable
 */
export interface Review {
  id: string;
  userId: string;               // UUID del usuario autor de la reseña
  targetType: ReviewTargetType; // Identifica si es de un evento, álbum o canción

  /*Organizado igual que en supabase, foreign key señala al objeto de la review, nullable*/
  eventId?: string | null;
  albumId?: string | null;
  trackId?: string | null;

  //rating: ReviewRating;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * DTO para crear una nueva reseña desde el cliente móvil
 */
export interface CreateReviewDTO {
  targetType: ReviewTargetType;
  targetId: string;
  rating: ReviewRating;
  comment?: string;
}

/**
 * DTO para actualizar una reseña existente
 */
export interface UpdateEventReviewDTO {
  rating?: ReviewRating;
  comment?: string;
}

/**
 * Desglose por número de estrellas/puntuaciones
 */
export interface RatingBreakdown {
  5: number;
  4: number;
  3: number;
  2: number;
  1: number;
}

/**
 * Resumen de opiniones procesado por Inteligencia Artificial (Overview por IA)
 */
export interface AIReviewSummary {
  summary: string;
  highlights: string[];
  areasForImprovement?: string[];
  generatedAt: string;
  /** Nº de reseñas válidas en que se basó el resumen (PA 1001 y 1008) */
  reviewCount: number;
}

/**
 * Mínimo de reseñas CON COMENTARIO (contienen la opinión que la IA resuma)
 * para poder generar un resumen. PA 1003.
 */
export const MIN_VALID_REVIEWS_FOR_SUMMARY = 1;

/**
 * Códigos de error tipados del endpoint de resumen.
 * El cliente los usa para decidir el estado de la UI sin parsear mensajes.
 */
export type AIReviewSummaryErrorCode =
  | 'UNAUTHORIZED'         // token inválido o ausente
  | 'TARGET_NOT_FOUND'     // el evento/álbum/track no existe
  | 'NO_REVIEWS'           // PA 1006: 0 reseñas -> la UI muestra el estado vacío
  | 'INSUFFICIENT_REVIEWS' // PA 1003: menos de MIN_VALID_REVIEWS_FOR_SUMMARY
  | 'SUMMARY_NOT_FOUND'    // no hay aún resumen guardado para ese objetivo
  | 'AI_UNAVAILABLE';      // PA 1007: fallo del proveedor de IA

/**
 * GET /api/review-summary/status/:targetType/:targetId
 * El cliente lo consulta al montar la ficha para decidir si el botón
 * "Generar resumen con IA" se muestra o se deshabilita.
 */
export interface AIReviewSummaryStatusDTO {
  targetType: ReviewSummaryTargetType;
  targetId: string;
  /** Reseñas CON comentario válido disponible para resumir */
  validReviewCount: number;
  canGenerate: boolean;
}

/**
 * Estadísticas genéricas de reseñas aplicables a un Evento, Álbum o Track
 */
export interface ReviewStats {
  targetType: ReviewTargetType;
  targetId: string;
  averageRating: number;
  totalReviews: number;
  breakdown: RatingBreakdown;
  aiSummary?: AIReviewSummary | null;
}

/**
 * Reseña enriquecida para mostrar en listas con información del usuario
 */
export interface ReviewListItemDTO extends Review {
  user: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
  };
}
