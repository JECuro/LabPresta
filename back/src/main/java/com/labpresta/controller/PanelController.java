package com.labpresta.controller;

import com.labpresta.model.Equipo;
import com.labpresta.model.Prestamo;
import com.labpresta.repository.EquipoRepository;
import com.labpresta.repository.PrestamoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/panel")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PanelController {

    private final EquipoRepository equipoRepository;
    private final PrestamoRepository prestamoRepository;

    @GetMapping("/resumen")
    public Map<String, Long> resumen() {
        long totalEquipos = equipoRepository.count();
        long unidadesDisponibles = equipoRepository.findAll().stream()
            .mapToLong(Equipo::getStockDisponible).sum();
        long prestamosActivos = prestamoRepository.findByEstado(Prestamo.EstadoPrestamo.ACTIVO).size();
        long prestamosVencidos = prestamoRepository.findByEstado(Prestamo.EstadoPrestamo.VENCIDO).size();

        return Map.of(
            "totalEquipos", totalEquipos,
            "unidadesDisponibles", unidadesDisponibles,
            "prestamosActivos", prestamosActivos,
            "prestamosVencidos", prestamosVencidos
        );
    }
}
