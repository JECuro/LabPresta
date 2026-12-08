package com.labpresta.controller;

import com.labpresta.model.Estudiante;
import com.labpresta.service.EstudianteService;
import com.labpresta.service.PrestamoService;
import com.labpresta.model.Prestamo;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/estudiantes")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class EstudianteController {

    private final EstudianteService estudianteService;
    private final PrestamoService prestamoService;

    @GetMapping
    public List<Estudiante> listar() {
        return estudianteService.listar();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Estudiante registrar(@Valid @RequestBody Estudiante estudiante) {
        return estudianteService.registrar(estudiante);
    }

    @PutMapping("/{id}")
    public Estudiante editar(@PathVariable Long id, @Valid @RequestBody Estudiante estudiante) {
        return estudianteService.editar(id, estudiante);
    }

    @GetMapping("/{id}/prestamos")
    public List<Prestamo> historial(@PathVariable Long id) {
        return prestamoService.historialEstudiante(id);
    }
}
