package com.sena.sistema_aprendices.controller;

import com.sena.sistema_aprendices.dto.AprendizRequest;
import com.sena.sistema_aprendices.model.Aprendiz;
import com.sena.sistema_aprendices.service.AprendizService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/aprendices")
public class AprendizController {

    private final AprendizService service;
    
    // Constructor para inyectar las dependencias de Spring.
    public AprendizController(AprendizService service) {
        this.service = service;
    }

    @GetMapping
    public List<Aprendiz> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public Aprendiz obtener(@PathVariable Long id) {
        return service.obtener(id);
    }

    @GetMapping("/ficha/{fichaId}")
    public List<Aprendiz> listarPorFicha(@PathVariable Long fichaId) {
        return service.listarPorFicha(fichaId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Aprendiz crear(@Valid @RequestBody AprendizRequest body) {
        return service.crear(body);
    }

    @PutMapping("/{id}")
    public Aprendiz actualizar(@PathVariable Long id, @Valid @RequestBody AprendizRequest body) {
        return service.actualizar(id, body);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        service.eliminar(id);
    }
}
