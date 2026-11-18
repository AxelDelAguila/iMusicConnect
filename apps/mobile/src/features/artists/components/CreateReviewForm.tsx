import React, { useState } from "react";
import { View, Text, TextInput, Button, Alert, Platform } from "react-native";
import { validateReview } from "../../reviews/reviewValidation";
import { useCreateReview } from "../hooks/useCreateReview";

type CreateReviewFormProps = {
  eventId: string;
  onCancel?: () => void;
  onSuccess?: () => void;
};
const showMessage = (title: string, message: string) => {
    if (Platform.OS === "web") {
        window.alert(`${title}: ${message}`);
    } else {
        Alert.alert(title, message);
    }
};
export default function CreateReviewForm({
  eventId,
  onCancel,
  onSuccess,
}: CreateReviewFormProps) {
    const [rating, setRating] = useState<number>(0);
    const [comment, setComment] = useState<string>("");
    const createReview = useCreateReview();
    const saving = createReview.isPending;

    const handlePublish = async () => {
        if (saving) return;

        const error = validateReview(rating, comment);

        if (error) {
            showMessage("Error", error);
            return;
        }

        try {
            await createReview.mutateAsync({
                eventId,
                rating,
                comment
            });

            showMessage("Éxito", "Reseña publicada correctamente");

            setRating(0);
            setComment("");
            onSuccess?.();
        } catch (error) {
            showMessage(
                "Error",
                error instanceof Error
                    ? error.message
                    : "No se ha podido publicar la reseña"
            );
        }
    };

    const handleCancel = () => {
        if (saving) return;

        setRating(0);
        setComment("");
        onCancel?.();
    };

    return (
        <View>
            <Text>Deja tu reseña</Text>

            <Text>Selecciona una valoración:</Text>

            <View style={{ flexDirection: "row" }}>
                {[1, 2, 3, 4, 5].map((star) => (
                    <Button
                        key={star}
                        title={star <= rating ? "★" : "☆"}
                        onPress={() => setRating(star)}
                        disabled={saving}
                    />
                ))}
            </View>

            <Text>Valoración seleccionada: {rating}</Text>

            <Text>Comentario (opcional):</Text>
            <TextInput
                value={comment}
                onChangeText={setComment}
                placeholder="Escribe tu opinión..."
                multiline
                maxLength={2000}
                editable={!saving}
                style={{
                    borderWidth: 1,
                    borderColor: "gray",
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
                    disabled={saving}
                />

                <Button
                    title={saving ? "Publicando..." : "Publicar"}
                    onPress={handlePublish}
                    disabled={saving}
                />
            </View>
        </View>
    );
}
