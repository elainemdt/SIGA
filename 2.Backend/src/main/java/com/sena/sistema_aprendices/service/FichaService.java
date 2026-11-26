package com.sena.sistema_aprendices.service;

import com.sena.sistema_aprendices.dto.FichaRequest;
import com.sena.sistema_aprendices.exception.*;
import com.sena.sistema_aprendices.model.*;
import com.sena.sistema_aprendices.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional
public class FichaService {

    private final FichaRepository repo;
    private final InstructorRepository instructorRepo;
    private final CompetenciaRepository competenciaRepo;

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
        if (repo.existsByNumero(r.numero()))
            throw new DuplicadoException("Ya existe la ficha " + r.numero());
        Ficha f = new Ficha();
        aplicar(f, r);
        return repo.save(f);
    }

    public Ficha actualizar(Long id, FichaRequest r) {
        Ficha f = obtener(id);
        if (repo.existsByNumeroAndIdNot(r.numero(), id))
            throw new DuplicadoException("Ya existe la ficha " + r.numero());
        aplicar(f, r);
        return repo.save(f);
    }

    public void eliminar(Long id) {
        repo.delete(obtener(id));
    }

    private void aplicar(Ficha f, FichaRequest r) {
        Instructor instructor = instructorRepo.findById(r.instructorId())
                .orElseThrow(() -> new RecursoNoEncontradoException("Instructor con id " + r.instructorId() + " no encontrado"));
        Set<Competencia> competencias = new HashSet<>();
        if (r.competenciaIds() != null) {
            for (Long cid : r.competenciaIds()) {
                competencias.add(competenciaRepo.findById(cid)
                        .orElseThrow(() -> new RecursoNoEncontradoException("Competencia con id " + cid + " no encontrada")));
            }
        }
        f.setNumero(r.numero());
        f.setPrograma(r.programa());
        f.setJornada(r.jornada());
        if (r.estado() != null) f.setEstado(r.estado());
        f.setInstructorLider(instructor);
        f.setCompetencias(competencias);
    }
}
