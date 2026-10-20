import React, { useState } from "react";
import { View, Text, TextInput, Button } from "react-native";
import { validateReview } from "../../reviews/reviewValidation";

export default function CreateReviewForm() {
    const [rating, setRating] = useState<number>(0);
    const [comment, setComment] = useState<string>("");

    return(
        <View>
            <Text>Deja tu reseña</Text>

            <Text>Selecciona una valoración:</Text>

            <View style={{ flexDirection: "row" }}>
                {[1, 2, 3, 4, 5].map((star) => (
                <Button
                    key={star}
                    title={star <= rating ? "★" : "☆"}
                    onPress={() => setRating(star)}
                />
        ))}
        </View>
            <Text>Valoración seleccionada: {rating}</Text>
        </View>
    );
}