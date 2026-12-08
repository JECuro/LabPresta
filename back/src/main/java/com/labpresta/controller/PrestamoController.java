package com.labpresta.controller;

import com.labpresta.model.Prestamo;
import com.labpresta.service.PrestamoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/prestamos")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PrestamoController {

    private final PrestamoService prestamoService;

    @GetMapping
    public List<Prestamo> listar(@RequestParam(required = false) String estado) {
        if (estado != null) {
            return prestamoService.listarPorEstado(Prestamo.EstadoPrestamo.valueOf(estado.toUpperCase()));
        }
        return prestamoService.listarPorEstado(Prestamo.EstadoPrestamo.ACTIVO);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Prestamo registrar(@RequestBody Map<String, Long> body) {
        return prestamoService.registrar(body.get("estudianteId"), body.get("equipoId"));
    }

    @PatchMapping("/{id}/devolucion")
    public Prestamo registrarDevolucion(@PathVariable Long id) {
        return prestamoService.registrarDevolucion(id);
    }
}
