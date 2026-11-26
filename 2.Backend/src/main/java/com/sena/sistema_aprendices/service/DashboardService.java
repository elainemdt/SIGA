package com.sena.sistema_aprendices.service;

import com.sena.sistema_aprendices.dto.*;
import com.sena.sistema_aprendices.model.Evaluacion;
import com.sena.sistema_aprendices.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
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

    public ResumenDashboard resumen() {
        Double promedio = evaluacionRepo.promedioGeneral();
        return new ResumenDashboard(
                usuarioRepo.count(),
                aprendizRepo.count(),
                instructorRepo.count(),
                fichaRepo.count(),
                competenciaRepo.count(),
                evaluacionRepo.count(),
                promedio == null ? 0.0 : Math.round(promedio * 100.0) / 100.0,
                evaluacionRepo.countByCalificacionGreaterThanEqual(NOTA_APROBACION),
                evaluacionRepo.countByCalificacionLessThan(NOTA_APROBACION));
    }

    public List<AprendicesPorFicha> aprendicesPorFicha() {
        return aprendizRepo.aprendicesPorFicha();
    }

    public List<PromedioPorFicha> promedioPorFicha() {
        return evaluacionRepo.promedioPorFicha().stream()
                .map(p -> new PromedioPorFicha(p.numero(), p.programa(),
                        p.promedio() == null ? 0.0 : Math.round(p.promedio() * 100.0) / 100.0,
                        p.totalEvaluaciones()))
                .toList();
    }

    public List<Evaluacion> ultimasEvaluaciones() {
        return evaluacionRepo.findTop5ByOrderByFechaDescIdDesc();
    }
}
