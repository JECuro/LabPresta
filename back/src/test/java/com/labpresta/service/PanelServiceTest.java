package com.labpresta.service;

import com.labpresta.dto.ResumenPanel;
import com.labpresta.model.Equipo.EstadoEquipo;
import com.labpresta.model.Prestamo.EstadoPrestamo;
import com.labpresta.repository.EquipoRepository;
import com.labpresta.repository.PrestamoRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PanelServiceTest {

    @Mock
    private EquipoRepository equipoRepository;
    @Mock
    private PrestamoRepository prestamoRepository;
    @Mock
    private PrestamoService prestamoService;
    @InjectMocks
    private PanelService panelService;

    // HU12
    @Test
    void resumen_actualizaVencidosYDevuelveIndicadores() {
        when(equipoRepository.countByEstado(EstadoEquipo.ACTIVO)).thenReturn(12L);
        when(equipoRepository.sumarStockDisponible(EstadoEquipo.ACTIVO)).thenReturn(40L);
        when(prestamoRepository.countByEstado(EstadoPrestamo.ACTIVO)).thenReturn(7L);
        when(prestamoRepository.countByEstado(EstadoPrestamo.VENCIDO)).thenReturn(2L);

        ResumenPanel resumen = panelService.resumen();

        assertThat(resumen).isEqualTo(new ResumenPanel(12, 40, 7, 2));
        verify(prestamoService).actualizarVencidos();
    }
}
