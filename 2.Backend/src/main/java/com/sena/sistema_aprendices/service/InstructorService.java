package com.sena.sistema_aprendices.service;

import com.sena.sistema_aprendices.exception.*;
import com.sena.sistema_aprendices.model.Instructor;
import com.sena.sistema_aprendices.repository.InstructorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class InstructorService {

    private final InstructorRepository repo;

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
        if (repo.existsByDocumento(i.getDocumento()))
            throw new DuplicadoException("Ya existe un instructor con el documento " + i.getDocumento());
        i.setId(null);
        return repo.save(i);
    }

    public Instructor actualizar(Long id, Instructor datos) {
        Instructor i = obtener(id);
        if (repo.existsByDocumentoAndIdNot(datos.getDocumento(), id))
            throw new DuplicadoException("Ya existe un instructor con el documento " + datos.getDocumento());
        i.setDocumento(datos.getDocumento());
        i.setNombres(datos.getNombres());
        i.setApellidos(datos.getApellidos());
        i.setEmail(datos.getEmail());
        i.setTelefono(datos.getTelefono());
        i.setEspecialidad(datos.getEspecialidad());
        return repo.save(i);
    }

    public void eliminar(Long id) {
        repo.delete(obtener(id));
    }
}
