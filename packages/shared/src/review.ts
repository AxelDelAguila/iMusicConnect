
/**
 * Aceptamos únicamente enteros del 1-5 como rating
 */
export type ReviewRating = 1 | 2 | 3 | 4 | 5;
/**
 * Objeto sobre el cuál se deja la reseña
 */
export type ReviewTargetType = 'event' | 'album' | 'track';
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
