package com.sena.sistema_aprendices.service;

import com.sena.sistema_aprendices.dto.AprendizRequest;
import com.sena.sistema_aprendices.exception.*;
import com.sena.sistema_aprendices.model.*;
import com.sena.sistema_aprendices.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import com.sena.sistema_aprendices.validation.Validaciones;

@Service
@Transactional
public class AprendizService {

    private final AprendizRepository repo;
    private final FichaRepository fichaRepo;
    private final EvaluacionRepository evaluacionRepo;

    // Constructor para inyectar las dependencias de Spring.
    public AprendizService(AprendizRepository repo, FichaRepository fichaRepo, EvaluacionRepository evaluacionRepo) {
        this.repo = repo;
        this.fichaRepo = fichaRepo;
        this.evaluacionRepo = evaluacionRepo;
    }

    @Transactional(readOnly = true)
    public List<Aprendiz> listar() {
        return repo.findAll();
    }

    @Transactional(readOnly = true)
    public List<Aprendiz> listarPorFicha(Long fichaId) {
        if (!fichaRepo.existsById(fichaId))
            throw new RecursoNoEncontradoException("Ficha con id " + fichaId + " no encontrada");
        return repo.findByFichaId(fichaId);
    }

    @Transactional(readOnly = true)
    public Aprendiz obtener(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Aprendiz con id " + id + " no encontrado"));
    }

    public Aprendiz crear(AprendizRequest r) {
        Validaciones.persona(r.tipoDocumento(), r.numeroDocumento(), r.nombres(), r.apellidos(), r.telefono());
        Validaciones.nacimiento(r.fechaNacimiento(), 14, "aprendiz");
        if (repo.existsByNumeroDocumento(r.numeroDocumento()))
            throw new DuplicadoException("Ya existe un aprendiz con el documento " + r.numeroDocumento());
        if (repo.existsByCorreo(r.correo()))
            throw new DuplicadoException("Ya existe un aprendiz con el correo " + r.correo());
        Aprendiz a = new Aprendiz();
        aplicar(a, r);
        return repo.save(a);
    }

    public Aprendiz actualizar(Long id, AprendizRequest r) {
        Validaciones.persona(r.tipoDocumento(), r.numeroDocumento(), r.nombres(), r.apellidos(), r.telefono());
        Validaciones.nacimiento(r.fechaNacimiento(), 14, "aprendiz");
        Aprendiz a = obtener(id);
        if (repo.existsByNumeroDocumentoAndIdNot(r.numeroDocumento(), id))
            throw new DuplicadoException("Ya existe un aprendiz con el documento " + r.numeroDocumento());
        if (repo.existsByCorreoAndIdNot(r.correo(), id))
            throw new DuplicadoException("Ya existe un aprendiz con el correo " + r.correo());
        aplicar(a, r);
        return repo.save(a);
    }

    public void eliminar(Long id) {
        Aprendiz a = obtener(id);
        if (evaluacionRepo.existsByAprendizId(id))
            throw new ReglaNegocioException("El aprendiz tiene evaluaciones; cámbialo a RETIRADO en lugar de eliminarlo");
        repo.delete(a);
    }

    private void aplicar(Aprendiz a, AprendizRequest r) {
        Ficha ficha = fichaRepo.findById(r.fichaId())
                .orElseThrow(() -> new RecursoNoEncontradoException("Ficha con id " + r.fichaId() + " no encontrada"));
        a.setTipoDocumento(r.tipoDocumento());
        a.setNumeroDocumento(r.numeroDocumento());
        a.setNombres(r.nombres());
        a.setApellidos(r.apellidos());
        a.setCorreo(r.correo());
        a.setTelefono(r.telefono());
        a.setFechaNacimiento(r.fechaNacimiento());
        if (r.estado() != null) a.setEstado(r.estado());
        a.setFicha(ficha);
    }
}
