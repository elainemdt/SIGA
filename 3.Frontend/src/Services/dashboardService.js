// dashboardService.js · Endpoints de solo lectura de /api/dashboard
import { request } from './api';

export const dashboardService = {
  resumen: () => request('/dashboard/resumen'),
  evaluaciones: () => request('/dashboard/evaluaciones'),
  aprendicesPorFicha: () => request('/dashboard/aprendices-por-ficha'),
  promedioPorFicha: () => request('/dashboard/promedio-por-ficha'),
  ultimasEvaluaciones: () => request('/dashboard/ultimas-evaluaciones')
};
