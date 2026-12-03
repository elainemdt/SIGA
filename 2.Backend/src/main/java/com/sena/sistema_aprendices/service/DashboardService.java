package com.sena.sistema_aprendices.service;

import com.sena.sistema_aprendices.dto.*;
import com.sena.sistema_aprendices.model.EstadoAprendiz;
import com.sena.sistema_aprendices.model.Evaluacion;
import com.sena.sistema_aprendices.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    // Nota mínima para aprobar
    private static final BigDecimal NOTA_APROBACION = new BigDecimal("3.0");

    private final UsuarioRepository usuarioRepo;
    private final AprendizRepository aprendizRepo;
    private final InstructorRepository instructorRepo;
    private final FichaRepository fichaRepo;
    private final CompetenciaRepository competenciaRepo;
    private final EvaluacionRepository evaluacionRepo;

    // Constructor para inyectar las dependencias de Spring.
    public DashboardService(UsuarioRepository usuarioRepo, AprendizRepository aprendizRepo, InstructorRepository instructorRepo, FichaRepository fichaRepo, CompetenciaRepository competenciaRepo, EvaluacionRepository evaluacionRepo) {
        this.usuarioRepo = usuarioRepo;
        this.aprendizRepo = aprendizRepo;
        this.instructorRepo = instructorRepo;
        this.fichaRepo = fichaRepo;
        this.competenciaRepo = competenciaRepo;
        this.evaluacionRepo = evaluacionRepo;
    }

    public ResumenDashboard resumen() {
        Double promedio = evaluacionRepo.promedioGeneral();
        return new ResumenDashboard(
                usuarioRepo.count(),
                aprendizRepo.count(),
                aprendizRepo.countByEstado(EstadoAprendiz.ACTIVO),
                instructorRepo.count(),
                fichaRepo.count(),
                competenciaRepo.count(),
                evaluacionRepo.count(),
                promedio == null ? 0.0 : Math.round(promedio * 100.0) / 100.0,
                evaluacionRepo.countByCalificacionGreaterThanEqual(NOTA_APROBACION),
                evaluacionRepo.countByCalificacionLessThan(NOTA_APROBACION));
    }

    public ResumenEvaluaciones resumenEvaluaciones() {
        Double promedio = evaluacionRepo.promedioGeneral();
        return new ResumenEvaluaciones(
                evaluacionRepo.count(),
                promedio == null ? 0.0 : Math.round(promedio * 100.0) / 100.0,
                evaluacionRepo.countByCalificacionGreaterThanEqual(NOTA_APROBACION),
                evaluacionRepo.countByCalificacionLessThan(NOTA_APROBACION)
        );
    }

    public List<AprendicesPorFicha> aprendicesPorFicha() {
        return aprendizRepo.aprendicesPorFicha();
    }

    public List<PromedioPorFicha> promedioPorFicha() {
        return evaluacionRepo.promedioPorFicha().stream()
                .map(p -> new PromedioPorFicha(p.numeroFicha(), p.programa(),
                        p.promedio() == null ? 0.0 : Math.round(p.promedio() * 100.0) / 100.0,
                        p.totalEvaluaciones()))
                .toList();
    }

    public List<Evaluacion> ultimasEvaluaciones() {
        return evaluacionRepo.findTop5ByOrderByFechaDescIdDesc();
    }
}
