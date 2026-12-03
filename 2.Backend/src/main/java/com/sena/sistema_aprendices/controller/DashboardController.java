package com.sena.sistema_aprendices.controller;

import com.sena.sistema_aprendices.dto.*;
import com.sena.sistema_aprendices.model.Evaluacion;
import com.sena.sistema_aprendices.service.DashboardService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService service;

    // Constructor para inyectar las dependencias de Spring.
    public DashboardController(DashboardService service) {
        this.service = service;
    }

    @GetMapping("/resumen")
    public ResumenDashboard resumen() {
        return service.resumen();
    }

    @GetMapping("/evaluaciones")
    public ResumenEvaluaciones resumenEvaluaciones() {
        return service.resumenEvaluaciones();
    }

    @GetMapping("/aprendices-por-ficha")
    public List<AprendicesPorFicha> aprendicesPorFicha() {
        return service.aprendicesPorFicha();
    }

    @GetMapping("/promedio-por-ficha")
    public List<PromedioPorFicha> promedioPorFicha() {
        return service.promedioPorFicha();
    }

    @GetMapping("/ultimas-evaluaciones")
    public List<Evaluacion> ultimasEvaluaciones() {
        return service.ultimasEvaluaciones();
    }
}
