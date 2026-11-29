package com.sena.sistema_aprendices.controller;

import com.sena.sistema_aprendices.dto.FichaRequest;
import com.sena.sistema_aprendices.model.Ficha;
import com.sena.sistema_aprendices.service.FichaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/fichas")
public class FichaController {

    private final FichaService service;

    // Constructor para inyectar las dependencias de Spring.
    public FichaController(FichaService service) {
        this.service = service;
    }

    @GetMapping
    public List<Ficha> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public Ficha obtener(@PathVariable Long id) {
        return service.obtener(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Ficha crear(@Valid @RequestBody FichaRequest body) {
        return service.crear(body);
    }

    @PutMapping("/{id}")
    public Ficha actualizar(@PathVariable Long id, @Valid @RequestBody FichaRequest body) {
        return service.actualizar(id, body);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        service.eliminar(id);
    }
}
