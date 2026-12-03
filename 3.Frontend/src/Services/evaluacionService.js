// evaluacionService.js · Operaciones sobre /api/evaluaciones
import { crearServicio, request } from './api';

export const evaluacionService = {
  ...crearServicio('evaluaciones'),
  // GET /api/evaluaciones/aprendiz/{aprendizId} → historial de notas de un aprendiz.
  listarPorAprendiz: (aprendizId) => request(`/evaluaciones/aprendiz/${aprendizId}`),
  // GET /api/evaluaciones/competencia/{competenciaId} → evaluaciones de una competencia.
  listarPorCompetencia: (competenciaId) => request(`/evaluaciones/competencia/${competenciaId}`)
};
