package com.sena.sistema_aprendices.controller;

import com.sena.sistema_aprendices.model.Competencia;
import com.sena.sistema_aprendices.service.CompetenciaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/competencias")
public class CompetenciaController {

    private final CompetenciaService service;

    // Constructor para inyectar las dependencias de Spring.
    public CompetenciaController(CompetenciaService service) {
        this.service = service;
    }

    @GetMapping
    public List<Competencia> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public Competencia obtener(@PathVariable Long id) {
        return service.obtener(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Competencia crear(@Valid @RequestBody Competencia body) {
        return service.crear(body);
    }

    @PutMapping("/{id}")
    public Competencia actualizar(@PathVariable Long id, @Valid @RequestBody Competencia body) {
        return service.actualizar(id, body);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        service.eliminar(id);
    }
}
