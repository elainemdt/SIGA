package com.sena.sistema_aprendices.service;

import com.sena.sistema_aprendices.exception.*;
import com.sena.sistema_aprendices.model.Competencia;
import com.sena.sistema_aprendices.repository.CompetenciaRepository;
import com.sena.sistema_aprendices.repository.EvaluacionRepository;
import com.sena.sistema_aprendices.repository.FichaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import com.sena.sistema_aprendices.validation.Validaciones;

@Service
@Transactional
public class CompetenciaService {

    private final CompetenciaRepository repo;
    private final FichaRepository fichaRepo;
    private final EvaluacionRepository evaluacionRepo;

    // Constructor para inyectar las dependencias de Spring.
    public CompetenciaService(CompetenciaRepository repo, FichaRepository fichaRepo, EvaluacionRepository evaluacionRepo) {
        this.repo = repo;
        this.fichaRepo = fichaRepo;
        this.evaluacionRepo = evaluacionRepo;
    }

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
        Validaciones.competencia(c.getCodigo(), c.getDuracionHoras());
        Validaciones.nombreCompetencia(c.getNombre());
        if (repo.existsByCodigo(c.getCodigo()))
            throw new DuplicadoException("Ya existe una competencia con el código " + c.getCodigo());
        c.setId(null);
        return repo.save(c);
    }

    public Competencia actualizar(Long id, Competencia datos) {
        Validaciones.competencia(datos.getCodigo(), datos.getDuracionHoras());
        Validaciones.nombreCompetencia(datos.getNombre());
        Competencia c = obtener(id);
        if (repo.existsByCodigoAndIdNot(datos.getCodigo(), id))
            throw new DuplicadoException("Ya existe una competencia con el código " + datos.getCodigo());
        c.setCodigo(datos.getCodigo());
        c.setNombre(datos.getNombre());
        c.setDescripcion(datos.getDescripcion());
        c.setDuracionHoras(datos.getDuracionHoras());
        if (datos.getEstado() != null) c.setEstado(datos.getEstado());
        return repo.save(c);
    }

    public void eliminar(Long id) {
        Competencia c = obtener(id);
        if (fichaRepo.existsByCompetenciasId(id))
            throw new ReglaNegocioException("La competencia está asignada a una ficha; quítala de la ficha primero");
        if (evaluacionRepo.existsByCompetenciaId(id))
            throw new ReglaNegocioException("La competencia tiene evaluaciones; márcala como INACTIVA en lugar de eliminarla");
        repo.delete(c);
    }
}
