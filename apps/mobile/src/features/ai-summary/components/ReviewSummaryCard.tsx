import React from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import type { ReviewSummaryTargetType } from '@imusicconnect/shared';
import { MIN_VALID_REVIEWS_FOR_SUMMARY } from '@imusicconnect/shared';
import { CtaButton } from '@/components/ui/CtaButton';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { ApiError } from '../api/reviewSummaryApi';
import { useGenerateReviewSummary } from '../api/useGenerateReviewSummary';
import { useReviewSummary } from '../api/useReviewSummary';
import { useReviewSummaryStatus } from '../api/useReviewSummaryStatus';

type ReviewSummaryCardProps = {
    targetType: ReviewSummaryTargetType;
    targetId: string;
};

const CARD_TITLE = 'Resumen con IA de las opiniones';
const ARTIST_CARD_TITLE = 'Resumen con IA de sus últimos 5 eventos';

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
 * Se muestra en la ficha del evento y en la del artista:
 *   <ReviewSummaryCard targetType="event" targetId={eventId} />
 *   <ReviewSummaryCard targetType="artist" targetId={artistId} />
 * En el artista agrupa las reseñas de sus últimos 5 eventos.
 *
 * El resumen se lee del servidor (GET), no solo del estado del botón, para
 * que siga visible al volver a la pantalla o al reiniciar la app.
 */
export default function ReviewSummaryCard({ targetType, targetId }: ReviewSummaryCardProps) {
    const status = useReviewSummaryStatus(targetType, targetId);
    const stored = useReviewSummary(targetType, targetId);
    const generate = useGenerateReviewSummary(targetType, targetId);
    const summary = stored.data ?? null;

    const isArtist = targetType === 'artist';
    const cardTitle = isArtist ? ARTIST_CARD_TITLE : CARD_TITLE;
    const generateLabel = isArtist
        ? 'Generar resumen de los últimos 5 eventos'
        : 'Generar resumen con IA';

    // Se calcula aquí porque más abajo TS estrecha el tipo de generate.error
    const errorText = generate.isError && generate.error ? errorMessageFor(generate.error) : null;
    const loadErrorText = stored.isError
        ? 'No se pudo cargar el resumen guardado. Puedes generarlo de nuevo.'
        : null;
    const statusErrorText = status.isError
        ? 'No se pudo comprobar el resumen. Revisa tu conexión e inténtalo de nuevo.'
        : null;

    function retry() {
        void status.refetch();
        void stored.refetch();
    }

    if (status.isLoading || stored.isLoading) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="small" color={colors.accent} />
            </View>
        );
    }

    // Con resumen guardado: se muestra y permite regenerar (PA 1008).
    if (summary) {
        return (
            <View style={styles.container}>
                <View style={styles.headerRow}>
                    <Text style={styles.title}>{cardTitle}</Text>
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
                    <Text style={styles.footerText}>
                        Basado en {summary.reviewCount} reseñas
                        {isArtist ? ' de sus últimos 5 eventos' : ''}
                    </Text>
                    <Text style={styles.footerText}>
                        Última actualización: {formatUpdatedAt(summary.generatedAt)}
                    </Text>
                </View>

                <CtaButton
                    label={generate.isPending ? 'Actualizando resumen…' : 'Actualizar resumen'}
                    loading={generate.isPending}
                    onPress={() => generate.mutate()}
                />
                {errorText && <Text style={styles.errorText}>{errorText}</Text>}
            </View>
        );
    }

    // Antes se ocultaba la tarjeta y parecía que la función no existía.
    // Si hay resumen guardado se muestra igualmente; el error solo afecta al
    // conteo que decide si se puede generar uno nuevo.
    if (statusErrorText) {
        return (
            <View style={styles.container}>
                <Text style={styles.title}>{cardTitle}</Text>
                <Text style={styles.errorText}>{statusErrorText}</Text>
                <CtaButton label="Reintentar" variant="light" compact onPress={retry} />
            </View>
        );
    }

    // PA 1006: no hay opiniones con comentario. Lo explicamos en vez de ocultar
    // la tarjeta, para que se sepa que el resumen vive aquí.
    if (status.data && status.data.validReviewCount === 0) {
        return (
            <View style={styles.container}>
                <Text style={styles.title}>{cardTitle}</Text>
                <Text style={styles.disabledText}>
                    {isArtist
                        ? 'Todavía no hay opiniones con comentario en sus últimos 5 eventos. Cuando las haya, podrás generar el resumen aquí.'
                        : 'Todavía no hay opiniones con comentario. Cuando las haya, podrás generar el resumen aquí.'}
                </Text>
            </View>
        );
    }

    // PA 1003: hay reseñas, pero menos del mínimo -> botón deshabilitado.
    if (status.data && !status.data.canGenerate) {
        return (
            <View style={styles.container}>
                <Text style={styles.title}>{cardTitle}</Text>
                <Text style={styles.disabledText}>
                    {isArtist
                        ? `No hay suficientes opiniones en sus últimos 5 eventos (${status.data.validReviewCount}/${MIN_VALID_REVIEWS_FOR_SUMMARY})`
                        : `No hay suficientes opiniones para generar un resumen (${status.data.validReviewCount}/${MIN_VALID_REVIEWS_FOR_SUMMARY})`}
                </Text>
            </View>
        );
    }

    // Aún sin resumen: botón que dispara la generación (PA 1007 controla el fallo).
    return (
        <View style={styles.container}>
            <Text style={styles.title}>{cardTitle}</Text>
            <Text style={styles.subtitle}>
                {isArtist
                    ? 'Un resumen neutral de las reseñas de sus últimos 5 eventos.'
                    : 'Un resumen neutral de lo que opina la comunidad.'}
            </Text>
            {loadErrorText && <Text style={styles.errorText}>{loadErrorText}</Text>}
            <CtaButton
                label={generate.isPending ? 'Generando resumen…' : generateLabel}
                loading={generate.isPending}
                onPress={() => generate.mutate()}
            />
            {errorText && <Text style={styles.errorText}>{errorText}</Text>}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.card,
        borderRadius: 20,
        // Contorno verde para distinguir el resumen de IA de las reseñas de usuarios
        borderWidth: 2,
        borderColor: colors.aiBorder,
        padding: 16,
        gap: 8,
    },
    title: { ...typography.bodyMedium, fontWeight: '600' },
    subtitle: { ...typography.body, color: colors.textMuted },
    disabledText: { ...typography.body, color: colors.textMuted },
    errorText: { ...typography.body, color: colors.error },
    summary: { ...typography.bodyLarge, lineHeight: 22 },
    bullet: { ...typography.bodyLarge, lineHeight: 22 },
    sectionTitle: typography.bodyMedium,
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    badge: {
        backgroundColor: colors.chip,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
    },
    badgeText: { ...typography.body, fontSize: 11, color: colors.textMuted },
    footerRow: { gap: 2, marginTop: 4 },
    footerText: { ...typography.body, color: colors.textMuted },
});
