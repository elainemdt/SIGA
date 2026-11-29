package com.sena.sistema_aprendices.service;

import com.sena.sistema_aprendices.exception.*;
import com.sena.sistema_aprendices.model.Instructor;
import com.sena.sistema_aprendices.repository.EvaluacionRepository;
import com.sena.sistema_aprendices.repository.FichaRepository;
import com.sena.sistema_aprendices.repository.InstructorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class InstructorService {

    private final InstructorRepository repo;
    private final FichaRepository fichaRepo;
    private final EvaluacionRepository evaluacionRepo;

    // Constructor para inyectar las dependencias de Spring.
    public InstructorService(InstructorRepository repo, FichaRepository fichaRepo, EvaluacionRepository evaluacionRepo) {
        this.repo = repo;
        this.fichaRepo = fichaRepo;
        this.evaluacionRepo = evaluacionRepo;
    }

    @Transactional(readOnly = true)
    public List<Instructor> listar() {
        return repo.findAll();
    }

    @Transactional(readOnly = true)
    public Instructor obtener(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Instructor con id " + id + " no encontrado"));
    }

    public Instructor crear(Instructor i) {
        if (repo.existsByNumeroDocumento(i.getNumeroDocumento()))
            throw new DuplicadoException("Ya existe un instructor con el documento " + i.getNumeroDocumento());
        i.setId(null);
        return repo.save(i);
    }

    public Instructor actualizar(Long id, Instructor datos) {
        Instructor i = obtener(id);
        if (repo.existsByNumeroDocumentoAndIdNot(datos.getNumeroDocumento(), id))
            throw new DuplicadoException("Ya existe un instructor con el documento " + datos.getNumeroDocumento());
        i.setTipoDocumento(datos.getTipoDocumento());
        i.setNumeroDocumento(datos.getNumeroDocumento());
        i.setNombres(datos.getNombres());
        i.setApellidos(datos.getApellidos());
        i.setCorreo(datos.getCorreo());
        i.setTelefono(datos.getTelefono());
        i.setEspecialidad(datos.getEspecialidad());
        if (datos.getEstado() != null) i.setEstado(datos.getEstado());
        return repo.save(i);
    }

    public void eliminar(Long id) {
        Instructor i = obtener(id);
        if (fichaRepo.existsByInstructorLiderId(id))
            throw new ReglaNegocioException("El instructor es líder de una ficha; reasigna la ficha antes de eliminarlo");
        if (evaluacionRepo.existsByInstructorId(id))
            throw new ReglaNegocioException("El instructor tiene evaluaciones registradas; márcalo como INACTIVO en lugar de eliminarlo");
        repo.delete(i);
    }
}
