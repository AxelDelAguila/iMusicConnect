export const MAX_COMMENT_LENGTH = 2000;

export function validateReview(
    rating: number,
    comment: string
): string | null {
    if(!Number.isInteger(rating) || rating < 1 || rating > 5){
        return "Debes seleccionar una valoración de 1 a 5 estrellas"
    }

    if(comment.length > MAX_COMMENT_LENGTH){
        return "El comentario no puede superear los 2000 caracterers"
    }

    return null;
}

