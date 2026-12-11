package com.labpresta.service;

import com.labpresta.dto.ResumenPanel;
import com.labpresta.model.Equipo;
import com.labpresta.model.Prestamo.EstadoPrestamo;
import com.labpresta.repository.EquipoRepository;
import com.labpresta.repository.PrestamoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

// HU12: indicadores del panel. Solo cuenta equipos activos (los de baja no se prestan).
@Service
@RequiredArgsConstructor
public class PanelService {

    private final EquipoRepository equipoRepository;
    private final PrestamoRepository prestamoRepository;
    private final PrestamoService prestamoService;

    @Transactional
    public ResumenPanel resumen() {
        prestamoService.actualizarVencidos();
        return new ResumenPanel(
            equipoRepository.countByEstado(Equipo.EstadoEquipo.ACTIVO),
            equipoRepository.sumarStockDisponible(Equipo.EstadoEquipo.ACTIVO),
            prestamoRepository.countByEstado(EstadoPrestamo.ACTIVO),
            prestamoRepository.countByEstado(EstadoPrestamo.VENCIDO)
        );
    }
}
