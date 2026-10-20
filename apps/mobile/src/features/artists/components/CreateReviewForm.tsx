import React, { useState } from "react";
import { View, Text, TextInput, Button } from "react-native";
import { validateReview } from "../../reviews/reviewValidation";

export default function CreateReviewForm() {
    const [rating, setRating] = useState<number>(0);
    const [comment, setComment] = useState<string>("");


    const handlePublish = () => {
        const error = validateReview(rating, comment);

        if (error) {
            alert(error)
            return;
        }

        alert("Reseña válida. Pendiente de guardar");
    };

    const handleCancel = () => {
        setRating(0);
        setComment("");
    };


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
        
        <Text>Comentario (opcional):</Text>
        <TextInput
            value = {comment}
            onChangeText = {setComment} 
            placeholder = "Escribe tu opinión..."
            multiline
            maxLength = {2000}
            style = {{
                borderWidth: 1,
                borderColor: 'gray',
                padding: 10,
                marginTop: 8,
                minHeight: 100
            }}
        />
        <Text>{comment.length}/2000 caracteres</Text>
            <View style={{ flexDirection: "row", marginTop: 20 }}>
                <Button
                    title="Cancelar"
                    onPress={handleCancel}
                />

            <Button
                title="Publicar"
                onPress={handlePublish}
            />
            </View>
        </View>
    );
}