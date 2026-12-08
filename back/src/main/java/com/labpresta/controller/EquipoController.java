package com.labpresta.controller;

import com.labpresta.model.Equipo;
import com.labpresta.service.EquipoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/equipos")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class EquipoController {

    private final EquipoService equipoService;

    @GetMapping
    public List<Equipo> listar(@RequestParam(required = false) String q) {
        if (q != null && !q.isBlank()) return equipoService.buscar(q);
        return equipoService.listar();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Equipo registrar(@Valid @RequestBody Equipo equipo) {
        return equipoService.registrar(equipo);
    }

    @PutMapping("/{id}")
    public Equipo editar(@PathVariable Long id, @Valid @RequestBody Equipo equipo) {
        return equipoService.editar(id, equipo);
    }

    @PatchMapping("/{id}/baja")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void darDeBaja(@PathVariable Long id) {
        equipoService.darDeBaja(id);
    }
}
