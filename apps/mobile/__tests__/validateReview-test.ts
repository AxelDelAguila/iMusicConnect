import { validateReview } from '../src/features/reviews/reviewValidation';

describe('validateReview', () => {
  it('acepta una valoración válida', () => {
    expect(validateReview(5, 'Concierto genial')).toBeNull();
  });

  it('rechaza una valoración fuera de rango', () => {
    expect(validateReview(0, 'Concierto genial')).toBe(
      'Debes seleccionar una valoración de 1 a 5 estrellas',
    );
  });
});
