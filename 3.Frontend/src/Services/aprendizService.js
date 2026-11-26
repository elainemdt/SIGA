// aprendizService.js · Operaciones sobre /api/aprendices
import { crearServicio, request } from './api';

export const aprendizService = {
  ...crearServicio('aprendices'),
  // GET /api/aprendices/ficha/{fichaId} → solo los aprendices de esa ficha.
  // Es la base del flujo de calificación: primero se elige la ficha y luego el aprendiz.
  listarPorFicha: (fichaId) => request(`/aprendices/ficha/${fichaId}`)
};
