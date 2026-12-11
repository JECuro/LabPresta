package com.labpresta.controller;

import com.labpresta.dto.PrestamoRequest;
import com.labpresta.model.Prestamo;
import com.labpresta.model.Prestamo.EstadoPrestamo;
import com.labpresta.service.PrestamoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/api/prestamos")
@RequiredArgsConstructor
public class PrestamoController {

    private final PrestamoService prestamoService;

    // ?estado=ACTIVO|VENCIDO|DEVUELTO; sin parámetro devuelve todos
    @GetMapping
    public List<Prestamo> listar(@RequestParam(required = false) String estado) {
        return prestamoService.listar(convertirEstado(estado));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Prestamo registrar(@Valid @RequestBody PrestamoRequest request) {
        return prestamoService.registrar(request.estudianteId(), request.equipoId());
    }

    @PatchMapping("/{id}/devolucion")
    public Prestamo registrarDevolucion(@PathVariable Long id) {
        return prestamoService.registrarDevolucion(id);
    }

    private EstadoPrestamo convertirEstado(String estado) {
        if (estado == null || estado.isBlank()) {
            return null;
        }
        return Arrays.stream(EstadoPrestamo.values())
            .filter(e -> e.name().equalsIgnoreCase(estado.trim()))
            .findFirst()
            .orElseThrow(() -> new IllegalArgumentException(
                "Estado inválido: " + estado + ". Use ACTIVO, VENCIDO o DEVUELTO"));
    }
}
