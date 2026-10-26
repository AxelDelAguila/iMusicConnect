import React from 'react';
import {
    View,
    Text,
    Button,
    ActivityIndicator,
    StyleSheet,
} from 'react-native';
import type { ReviewTargetType } from '@imusicconnect/shared';
import { MIN_VALID_REVIEWS_FOR_SUMMARY } from '@imusicconnect/shared';
import { useReviewSummaryStatus } from '../api/useReviewSummaryStatus';
import { useGenerateReviewSummary } from '../api/useGenerateReviewSummary';
import { ApiError } from '../api/reviewSummaryApi';

type ReviewSummaryCardProps = {
    targetType: ReviewTargetType;
    targetId: string;
};

function formatUpdatedAt(iso: string): string {
    try {
        return new Intl.DateTimeFormat('es-ES', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }).format(new Date(iso));
    } catch {
        return iso;
    }
}

/** Mensaje de error según el código (PA 1003, 1007). Nunca se parsea texto libre. */
function errorMessageFor(error: unknown): string {
    if (error instanceof ApiError) {
        switch (error.code) {
            case 'INSUFFICIENT_REVIEWS':
            case 'NO_REVIEWS':
                return 'No hay suficientes opiniones para generar un resumen';
            default:
                return 'No se ha podido generar el resumen, inténtalo más tarde';
        }
    }
    return 'No se ha podido generar el resumen, inténtalo más tarde';
}

/**
 * Overview de IA (Resumen de opiniones) de la ficha, PAs 1001-1010.
 * Colocar en la ficha del evento/álbum/track, encima de la lista de reseñas:
 *   <ReviewSummaryCard targetType="event" targetId={eventId} />
 */
export default function ReviewSummaryCard({ targetType, targetId }: ReviewSummaryCardProps) {
    const status = useReviewSummaryStatus(targetType, targetId);
    const generate = useGenerateReviewSummary(targetType, targetId);
    const summary = generate.data;
    // Se calcula aquí porque más abajo TS estrecha el tipo de generate.error
    const errorText = generate.isError && generate.error ? errorMessageFor(generate.error) : null;

    // Cargando el estado inicial del botón
    if (status.isLoading) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="small" />
            </View>
        );
    }

    // PA 1006 (sin reseñas) y estado indeterminado: la tarjeta no aparece
    if (!status.data || status.data.validReviewCount === 0 || status.isError) {
        return null;
    }

    // PA 1003: hay reseñas, pero menos del mínimo -> botón deshabilitado
    if (!status.data.canGenerate && !summary) {
        return (
            <View style={styles.container}>
                <Text style={styles.title}>Resumen de opiniones</Text>
                <Text style={styles.disabledText}>
                    No hay suficientes opiniones para generar un resumen ({status.data.validReviewCount}/{MIN_VALID_REVIEWS_FOR_SUMMARY})
                </Text>
            </View>
        );
    }

    // Aún sin resumen: botón que dispara la generación (PA 1007 controla el fallo)
    if (!summary) {
        return (
            <View style={styles.container}>
                <Text style={styles.title}>Resumen de opiniones</Text>
                <Button
                    title={generate.isPending ? 'Generando…' : 'Resumen de opiniones'}
                    onPress={() => generate.mutate()}
                    disabled={generate.isPending}
                />
                {errorText && (
                    <Text style={styles.errorText}>{errorText}</Text>
                )}
            </View>
        );
    }

    // Con resumen, la tarjeta se muestra y permite regenerar (PA 1008)
    return (
        <View style={styles.container}>
            <View style={styles.headerRow}>
                <Text style={styles.title}>Resumen de opiniones</Text>
                <View style={styles.badge}>
                    <Text style={styles.badgeText}>Generado por IA</Text>
                </View>
            </View>

            <Text style={styles.summary}>{summary.summary}</Text>

            {summary.highlights.length > 0 && (
                <View>
                    {summary.highlights.map((item) => (
                        <Text key={item} style={styles.bullet}>• {item}</Text>
                    ))}
                </View>
            )}

            {summary.areasForImprovement && summary.areasForImprovement.length > 0 && (
                <View>
                    <Text style={styles.sectionTitle}>A mejorar:</Text>
                    {summary.areasForImprovement.map((item) => (
                        <Text key={item} style={styles.bullet}>• {item}</Text>
                    ))}
                </View>
            )}

            <View style={styles.footerRow}>
                <Text style={styles.footerText}>Basado en {summary.reviewCount} reseñas</Text>
                <Text style={styles.footerText}>
                    Última actualización: {formatUpdatedAt(summary.generatedAt)}
                </Text>
            </View>

            <Button
                title={generate.isPending ? 'Actualizando…' : 'Actualizar resumen'}
                onPress={() => generate.mutate()}
                disabled={generate.isPending}
            />
            {errorText && (
                <Text style={styles.errorText}>{errorText}</Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
        borderBottomWidth: 1,
        borderColor: '#eee',
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 8,
    },
    disabledText: {
        color: '#777',
        marginTop: 4,
    },
    errorText: {
        color: '#c0392b',
        marginTop: 8,
    },
    summary: {
        marginVertical: 8,
        lineHeight: 20,
    },
    bullet: {
        lineHeight: 20,
    },
    sectionTitle: {
        fontWeight: '600',
        marginTop: 8,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    badge: {
        backgroundColor: '#eef0f3',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
    },
    badgeText: {
        fontSize: 11,
        color: '#555',
    },
    footerRow: {
        marginTop: 8,
        marginBottom: 8,
    },
    footerText: {
        fontSize: 12,
        color: '#777',
    },
});
