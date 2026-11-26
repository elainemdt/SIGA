package com.sena.sistema_aprendices.service;

import com.sena.sistema_aprendices.exception.*;
import com.sena.sistema_aprendices.model.Competencia;
import com.sena.sistema_aprendices.repository.CompetenciaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CompetenciaService {

    private final CompetenciaRepository repo;

    @Transactional(readOnly = true)
    public List<Competencia> listar() {
        return repo.findAll();
    }

    @Transactional(readOnly = true)
    public Competencia obtener(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Competencia con id " + id + " no encontrada"));
    }

    public Competencia crear(Competencia c) {
        if (repo.existsByCodigo(c.getCodigo()))
            throw new DuplicadoException("Ya existe una competencia con el código " + c.getCodigo());
        c.setId(null);
        return repo.save(c);
    }

    public Competencia actualizar(Long id, Competencia datos) {
        Competencia c = obtener(id);
        if (repo.existsByCodigoAndIdNot(datos.getCodigo(), id))
            throw new DuplicadoException("Ya existe una competencia con el código " + datos.getCodigo());
        c.setCodigo(datos.getCodigo());
        c.setNombre(datos.getNombre());
        c.setDescripcion(datos.getDescripcion());
        c.setHoras(datos.getHoras());
        return repo.save(c);
    }

    public void eliminar(Long id) {
        repo.delete(obtener(id));
    }
}
