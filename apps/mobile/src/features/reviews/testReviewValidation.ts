import { validateReview } from "./reviewValidation";

console.log(validateReview(5, "Concierto genial!"));

console.log(validateReview(0, "Concierto fantastico!"));

console.log(validateReview(4, "x".repeat(501)));

console.log(validateReview(4, ""));