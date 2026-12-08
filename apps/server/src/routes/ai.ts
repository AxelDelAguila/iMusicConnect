/**
 * Endpoints del Overview de IA:
 *   GET  /api/review-summary/status/:targetType/:targetId  (barato, para la UI)
 *   GET  /api/review-summary/:targetType/:targetId         (resumen ya guardado)
 *   POST /api/review-summary/:targetType/:targetId         (genera o sirve caché)
 */
import { Router, type Request, type Response } from 'express';
import type { ReviewSummaryTargetType } from '@imusicconnect/shared';
import { getAuthUser } from '../lib/auth.js';
import { AIError } from '../lib/errors.js';
import {
  getReviewSummaryForTarget,
  getReviewSummaryStatus,
  getStoredReviewSummary,
} from '../services/aiSummaryService.js';

const TARGET_TYPES: readonly ReviewSummaryTargetType[] = [
  'event',
  'album',
  'track',
  'artist',
];

export const aiRouter = Router();

function parseTargetType(raw: string): ReviewSummaryTargetType {
  if (!TARGET_TYPES.includes(raw as ReviewSummaryTargetType)) {
    throw new AIError('TARGET_NOT_FOUND', 404, 'Tipo de objetivo no soportado');
  }
  return raw as ReviewSummaryTargetType;
}

async function requireUser(req: Request): Promise<void> {
  const user = await getAuthUser(req);
  if (!user) {
    throw new AIError('UNAUTHORIZED', 401, 'Sesión no válida');
  }
}

function handleErrors(error: unknown, res: Response): void {
  if (error instanceof AIError) {
    res.status(error.status).json({
      error: { code: error.code, message: error.message },
    });
    return;
  }
  console.error('[ai-router] error inesperado', error);
  res.status(500).json({
    error: { code: 'AI_UNAVAILABLE', message: 'Error interno del servidor' },
  });
}

aiRouter.get(
  '/review-summary/status/:targetType/:targetId',
  async (req: Request, res: Response) => {
    try {
      await requireUser(req);
      const targetType = parseTargetType(String(req.params.targetType));
      const status = await getReviewSummaryStatus(
        targetType,
        String(req.params.targetId),
      );
      res.status(200).json(status);
    } catch (error) {
      handleErrors(error, res);
    }
  },
);

aiRouter.get(
  '/review-summary/:targetType/:targetId',
  async (req: Request, res: Response) => {
    try {
      await requireUser(req);
      const targetType = parseTargetType(String(req.params.targetType));
      const summary = await getStoredReviewSummary(targetType, String(req.params.targetId));
      if (!summary) {
        throw new AIError(
          'SUMMARY_NOT_FOUND',
          404,
          'Todavía no hay resumen guardado para este objetivo',
        );
      }
      res.status(200).json(summary);
    } catch (error) {
      handleErrors(error, res);
    }
  },
);

aiRouter.post(
  '/review-summary/:targetType/:targetId',
  async (req: Request, res: Response) => {
    try {
      await requireUser(req);
      const targetType = parseTargetType(String(req.params.targetType));
      const summary = await getReviewSummaryForTarget(
        targetType,
        String(req.params.targetId),
      );
      res.status(200).json(summary);
    } catch (error) {
      handleErrors(error, res);
    }
  },
);
