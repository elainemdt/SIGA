package com.sena.sistema_aprendices.controller;

import com.sena.sistema_aprendices.model.Instructor;
import com.sena.sistema_aprendices.service.InstructorService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/instructores")
public class InstructorController {

    private final InstructorService service;

    // Constructor para inyectar las dependencias de Spring.
    public InstructorController(InstructorService service) {
        this.service = service;
    }

    @GetMapping
    public List<Instructor> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public Instructor obtener(@PathVariable Long id) {
        return service.obtener(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Instructor crear(@Valid @RequestBody Instructor body) {
        return service.crear(body);
    }

    @PutMapping("/{id}")
    public Instructor actualizar(@PathVariable Long id, @Valid @RequestBody Instructor body) {
        return service.actualizar(id, body);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        service.eliminar(id);
    }
}
