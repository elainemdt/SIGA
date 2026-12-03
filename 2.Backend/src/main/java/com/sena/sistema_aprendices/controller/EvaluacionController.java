package com.sena.sistema_aprendices.controller;

import com.sena.sistema_aprendices.dto.EvaluacionRequest;
import com.sena.sistema_aprendices.model.Evaluacion;
import com.sena.sistema_aprendices.service.EvaluacionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/evaluaciones")
public class EvaluacionController {

    private final EvaluacionService service;

    // Constructor para inyectar las dependencias de Spring.
    public EvaluacionController(EvaluacionService service) {
        this.service = service;
    }

    @GetMapping
    public List<Evaluacion> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public Evaluacion obtener(@PathVariable Long id) {
        return service.obtener(id);
    }

    @GetMapping("/aprendiz/{aprendizId}")
    public List<Evaluacion> listarPorAprendiz(@PathVariable Long aprendizId) {
        return service.listarPorAprendiz(aprendizId);
    }

    @GetMapping("/competencia/{competenciaId}")
    public List<Evaluacion> listarPorCompetencia(@PathVariable Long competenciaId) {
        return service.listarPorCompetencia(competenciaId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Evaluacion crear(@Valid @RequestBody EvaluacionRequest body) {
        return service.crear(body);
    }

    @PutMapping("/{id}")
    public Evaluacion actualizar(@PathVariable Long id, @Valid @RequestBody EvaluacionRequest body) {
        return service.actualizar(id, body);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        service.eliminar(id);
    }
}
