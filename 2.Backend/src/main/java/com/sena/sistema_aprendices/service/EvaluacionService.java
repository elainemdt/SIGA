package com.sena.sistema_aprendices.service;

import com.sena.sistema_aprendices.dto.EvaluacionRequest;
import com.sena.sistema_aprendices.exception.*;
import com.sena.sistema_aprendices.model.*;
import com.sena.sistema_aprendices.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class EvaluacionService {

    private static final BigDecimal MIN = new BigDecimal("0.0");
    private static final BigDecimal MAX = new BigDecimal("5.0");

    private final EvaluacionRepository repo;
    private final AprendizRepository aprendizRepo;
    private final CompetenciaRepository competenciaRepo;
    private final InstructorRepository instructorRepo;

    @Transactional(readOnly = true)
    public List<Evaluacion> listar() {
        return repo.findAll();
    }

    @Transactional(readOnly = true)
    public List<Evaluacion> listarPorAprendiz(Long aprendizId) {
        if (!aprendizRepo.existsById(aprendizId))
            throw new RecursoNoEncontradoException("Aprendiz con id " + aprendizId + " no encontrado");
        return repo.findByAprendizId(aprendizId);
    }

    @Transactional(readOnly = true)
    public Evaluacion obtener(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Evaluación con id " + id + " no encontrada"));
    }

    public Evaluacion crear(EvaluacionRequest r) {
        Evaluacion e = new Evaluacion();
        aplicar(e, r, null);
        return repo.save(e);
    }

    public Evaluacion actualizar(Long id, EvaluacionRequest r) {
        Evaluacion e = obtener(id);
        aplicar(e, r, id);
        return repo.save(e);
    }

    public void eliminar(Long id) {
        repo.delete(obtener(id));
    }

    private void aplicar(Evaluacion e, EvaluacionRequest r, Long idActual) {
        // Regla de negocio: calificación entre 0.0 y 5.0
        if (r.calificacion().compareTo(MIN) < 0 || r.calificacion().compareTo(MAX) > 0)
            throw new ReglaNegocioException("La calificación debe estar entre 0.0 y 5.0");

        Aprendiz aprendiz = aprendizRepo.findById(r.aprendizId())
                .orElseThrow(() -> new RecursoNoEncontradoException("Aprendiz con id " + r.aprendizId() + " no encontrado"));
        Competencia competencia = competenciaRepo.findById(r.competenciaId())
                .orElseThrow(() -> new RecursoNoEncontradoException("Competencia con id " + r.competenciaId() + " no encontrada"));
        Instructor instructor = instructorRepo.findById(r.instructorId())
                .orElseThrow(() -> new RecursoNoEncontradoException("Instructor con id " + r.instructorId() + " no encontrado"));

        // Regla: solo se evalúan aprendices activos
        if (aprendiz.getEstado() != EstadoAprendiz.ACTIVO)
            throw new ReglaNegocioException("Solo se puede evaluar a aprendices en estado ACTIVO (actual: " + aprendiz.getEstado() + ")");

        // Regla: la competencia debe pertenecer a la ficha del aprendiz
        boolean enFicha = aprendiz.getFicha().getCompetencias().stream()
                .anyMatch(c -> c.getId().equals(competencia.getId()));
        if (!enFicha)
            throw new ReglaNegocioException("La competencia " + competencia.getCodigo()
                    + " no pertenece a la ficha " + aprendiz.getFicha().getNumero() + " del aprendiz");

        // Regla: una sola evaluación por aprendiz y competencia
        boolean duplicada = idActual == null
                ? repo.existsByAprendizIdAndCompetenciaId(aprendiz.getId(), competencia.getId())
                : repo.existsByAprendizIdAndCompetenciaIdAndIdNot(aprendiz.getId(), competencia.getId(), idActual);
        if (duplicada)
            throw new DuplicadoException("El aprendiz ya tiene una evaluación para la competencia " + competencia.getCodigo());

        // Regla: la fecha no puede ser futura
        LocalDate fecha = r.fecha() != null ? r.fecha() : LocalDate.now();
        if (fecha.isAfter(LocalDate.now()))
            throw new ReglaNegocioException("La fecha de la evaluación no puede ser futura");

        e.setAprendiz(aprendiz);
        e.setCompetencia(competencia);
        e.setInstructor(instructor);
        e.setCalificacion(r.calificacion().setScale(1, java.math.RoundingMode.HALF_UP));
        e.setObservaciones(r.observaciones());
        e.setFecha(fecha);
    }
}
