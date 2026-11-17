/**
 * Carga del .env del server.
 *
 * IMPORTANTE: este módulo debe importarse LO PRIMERO en el punto de entrada.
 * Los imports de ESM se evalúan en orden, así que al ir antes que cualquier
 * módulo que lea process.env (lib/supabase, aiProvider, auth...), dotenv ya
 * habrá cargado el archivo cuando esos módulos se evalúen.
 */
import dotenv from 'dotenv';

dotenv.config();