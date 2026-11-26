package com.sena.sistema_aprendices.controller;

import com.sena.sistema_aprendices.dto.*;
import com.sena.sistema_aprendices.model.Evaluacion;
import com.sena.sistema_aprendices.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService service;

    @GetMapping("/resumen")
    public ResumenDashboard resumen() {
        return service.resumen();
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
