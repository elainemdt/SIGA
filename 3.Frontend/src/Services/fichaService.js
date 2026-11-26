// fichaService.js · Operaciones sobre /api/fichas
// Cada ficha trae su instructorLider y su lista de competencias asociadas.
import { crearServicio } from './api';

export const fichaService = crearServicio('fichas');
