package com.sena.sistema_aprendices.service;

import com.sena.sistema_aprendices.dto.FichaRequest;
import com.sena.sistema_aprendices.exception.*;
import com.sena.sistema_aprendices.model.*;
import com.sena.sistema_aprendices.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import com.sena.sistema_aprendices.validation.Validaciones;

@Service
@Transactional
public class FichaService {

    private final FichaRepository repo;
    private final InstructorRepository instructorRepo;
    private final CompetenciaRepository competenciaRepo;
    private final AprendizRepository aprendizRepo;

    // Constructor para inyectar las dependencias de Spring.
    public FichaService(FichaRepository repo, InstructorRepository instructorRepo, CompetenciaRepository competenciaRepo, AprendizRepository aprendizRepo) {
        this.repo = repo;
        this.instructorRepo = instructorRepo;
        this.competenciaRepo = competenciaRepo;
        this.aprendizRepo = aprendizRepo;
    }

    @Transactional(readOnly = true)
    public List<Ficha> listar() {
        return repo.findAll();
    }

    @Transactional(readOnly = true)
    public Ficha obtener(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Ficha con id " + id + " no encontrada"));
    }

    public Ficha crear(FichaRequest r) {
        Validaciones.ficha(r.numeroFicha());
        Validaciones.programa(r.programa());
        if (repo.existsByNumeroFicha(r.numeroFicha()))
            throw new DuplicadoException("Ya existe la ficha " + r.numeroFicha());
        Ficha f = new Ficha();
        aplicar(f, r);
        return repo.save(f);
    }

    public Ficha actualizar(Long id, FichaRequest r) {
        Validaciones.ficha(r.numeroFicha());
        Validaciones.programa(r.programa());
        Ficha f = obtener(id);
        if (repo.existsByNumeroFichaAndIdNot(r.numeroFicha(), id))
            throw new DuplicadoException("Ya existe la ficha " + r.numeroFicha());
        aplicar(f, r);
        return repo.save(f);
    }

    public void eliminar(Long id) {
        Ficha f = obtener(id);
        if (aprendizRepo.existsByFichaId(id))
            throw new ReglaNegocioException("No se puede eliminar la ficha " + f.getNumeroFicha() + ": tiene aprendices asociados");
        repo.delete(f);
    }

    private void aplicar(Ficha f, FichaRequest r) {
        Validaciones.rango(r.fechaInicio(), r.fechaFin());
        Instructor instructor = instructorRepo.findById(r.instructorId())
                .orElseThrow(() -> new RecursoNoEncontradoException("Instructor con id " + r.instructorId() + " no encontrado"));
        Set<Competencia> competencias = new HashSet<>();
        if (r.competenciaIds() != null) {
            for (Long cid : r.competenciaIds()) {
                competencias.add(competenciaRepo.findById(cid)
                        .orElseThrow(() -> new RecursoNoEncontradoException("Competencia con id " + cid + " no encontrada")));
            }
        }
        f.setNumeroFicha(r.numeroFicha());
        f.setPrograma(r.programa());
        f.setFechaInicio(r.fechaInicio());
        f.setFechaFin(r.fechaFin());
        f.setJornada(r.jornada());
        if (r.estado() != null) f.setEstado(r.estado());
        f.setInstructorLider(instructor);
        f.setCompetencias(competencias);
    }
}
