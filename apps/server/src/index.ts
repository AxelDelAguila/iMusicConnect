import './lib/env.js';
import express from 'express';
import type { Request, Response } from 'express'; // <-- Usar 'type' explícito
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 4000;

// Middlewares
app.use(cors());
app.use(express.json());

// Feature: Overview de IA (Resumen de opiniones)
import { aiRouter } from './routes/ai.js';
app.use('/api', aiRouter);

// Feature: Solicitudes de contratación de artistas (mock de correo)
import { bookingRouter } from './routes/booking.js';
app.use('/api', bookingRouter);

// Ruta principal de prueba
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: '🚀 Servidor de iMusicConect corriendo correctamente',
    timestamp: new Date().toISOString(),
  });
});

// Ruta para verificación de estado (Health Check)
app.get('/api/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

// Arrancar el servidor
app.listen(PORT, () => {
  console.log(`\n=================================`);
  console.log(`🌐 Servidor escuchando en http://localhost:${PORT}`);
  console.log(`=================================\n`);
});