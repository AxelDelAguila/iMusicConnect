/**
 * Error de dominio del feature de resumen por IA.
 * `code` viaja al cliente en el body (AIReviewSummaryErrorCode del shared),
 * `status` es el código HTTP correspondiente.
 */
export class AIError extends Error {
  constructor(
    public code:
      | 'UNAUTHORIZED'
      | 'TARGET_NOT_FOUND'
      | 'NO_REVIEWS'
      | 'INSUFFICIENT_REVIEWS'
      | 'SUMMARY_NOT_FOUND'
      | 'AI_UNAVAILABLE',
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'AIError';
  }
}
