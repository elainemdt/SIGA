package com.sena.sistema_aprendices.service;

import com.sena.sistema_aprendices.dto.AprendizRequest;
import com.sena.sistema_aprendices.exception.*;
import com.sena.sistema_aprendices.model.*;
import com.sena.sistema_aprendices.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class AprendizService {

    private final AprendizRepository repo;
    private final FichaRepository fichaRepo;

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
        if (repo.existsByDocumento(r.documento()))
            throw new DuplicadoException("Ya existe un aprendiz con el documento " + r.documento());
        if (repo.existsByEmail(r.email()))
            throw new DuplicadoException("Ya existe un aprendiz con el correo " + r.email());
        Aprendiz a = new Aprendiz();
        aplicar(a, r);
        return repo.save(a);
    }

    public Aprendiz actualizar(Long id, AprendizRequest r) {
        Aprendiz a = obtener(id);
        if (repo.existsByDocumentoAndIdNot(r.documento(), id))
            throw new DuplicadoException("Ya existe un aprendiz con el documento " + r.documento());
        if (repo.existsByEmailAndIdNot(r.email(), id))
            throw new DuplicadoException("Ya existe un aprendiz con el correo " + r.email());
        aplicar(a, r);
        return repo.save(a);
    }

    public void eliminar(Long id) {
        repo.delete(obtener(id));
    }

    private void aplicar(Aprendiz a, AprendizRequest r) {
        Ficha ficha = fichaRepo.findById(r.fichaId())
                .orElseThrow(() -> new RecursoNoEncontradoException("Ficha con id " + r.fichaId() + " no encontrada"));
        a.setDocumento(r.documento());
        a.setNombres(r.nombres());
        a.setApellidos(r.apellidos());
        a.setEmail(r.email());
        a.setTelefono(r.telefono());
        if (r.estado() != null) a.setEstado(r.estado());
        a.setFicha(ficha);
    }
}
