package com.labpresta.service;

import com.labpresta.exception.RecursoNoEncontradoException;
import com.labpresta.exception.ReglaNegocioException;
import com.labpresta.model.Equipo;
import com.labpresta.model.Equipo.EstadoEquipo;
import com.labpresta.repository.EquipoRepository;
import com.labpresta.repository.PrestamoRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EquipoServiceTest {

    @Mock
    private EquipoRepository equipoRepository;
    @Mock
    private PrestamoRepository prestamoRepository;
    @InjectMocks
    private EquipoService equipoService;

    private Equipo equipo(Long id, String codigo, int total, int disponible, EstadoEquipo estado) {
        return new Equipo(id, codigo, "Laptop Lenovo", "Laptops", total, disponible, estado);
    }

    // CP01
    @Test
    void registrar_datosValidos_stockDisponibleIgualAlTotal() {
        Equipo datos = equipo(null, " LAP-001 ", 5, 0, null);
        when(equipoRepository.existsByCodigoIgnoreCase("LAP-001")).thenReturn(false);
        when(equipoRepository.save(any(Equipo.class))).thenAnswer(inv -> {
            Equipo e = inv.getArgument(0);
            e.setId(1L);
            return e;
        });

        Equipo resultado = equipoService.registrar(datos);

        assertThat(resultado.getId()).isEqualTo(1L);
        assertThat(resultado.getCodigo()).isEqualTo("LAP-001");
        assertThat(resultado.getStockDisponible()).isEqualTo(5);
        assertThat(resultado.getEstado()).isEqualTo(EstadoEquipo.ACTIVO);
    }

    // CP02 / RN01
    @Test
    void registrar_codigoDuplicado_lanzaExcepcionYNoGuarda() {
        when(equipoRepository.existsByCodigoIgnoreCase("LAP-001")).thenReturn(true);

        assertThatThrownBy(() -> equipoService.registrar(equipo(null, "LAP-001", 5, 0, null)))
            .isInstanceOf(ReglaNegocioException.class)
            .hasMessageContaining("LAP-001");
        verify(equipoRepository, never()).save(any());
    }

    // HU02
    @Test
    void listar_sinFiltroDevuelveTodosYConFiltroBusca() {
        List<Equipo> todos = List.of(equipo(1L, "LAP-001", 5, 5, EstadoEquipo.ACTIVO));
        List<Equipo> filtrados = List.of(equipo(2L, "PRY-001", 2, 2, EstadoEquipo.ACTIVO));
        when(equipoRepository.findAllByOrderByIdAsc()).thenReturn(todos);
        when(equipoRepository.buscar("pry")).thenReturn(filtrados);

        assertThat(equipoService.listar(null)).isEqualTo(todos);
        assertThat(equipoService.listar("   ")).isEqualTo(todos);
        assertThat(equipoService.listar(" pry ")).isEqualTo(filtrados);
    }

    @Test
    void obtener_existente_devuelveEquipo() {
        Equipo e = equipo(1L, "LAP-001", 5, 5, EstadoEquipo.ACTIVO);
        when(equipoRepository.findById(1L)).thenReturn(Optional.of(e));

        assertThat(equipoService.obtener(1L)).isSameAs(e);
    }

    @Test
    void equipoInexistente_lanzaRecursoNoEncontrado() {
        when(equipoRepository.findById(99L)).thenReturn(Optional.empty());
        when(equipoRepository.findByIdParaActualizar(99L)).thenReturn(Optional.empty());
        Equipo datos = equipo(null, "X", 1, 0, null);

        assertThatThrownBy(() -> equipoService.obtener(99L))
            .isInstanceOf(RecursoNoEncontradoException.class).hasMessage("Equipo no encontrado: 99");
        assertThatThrownBy(() -> equipoService.editar(99L, datos))
            .isInstanceOf(RecursoNoEncontradoException.class);
        assertThatThrownBy(() -> equipoService.darDeBaja(99L))
            .isInstanceOf(RecursoNoEncontradoException.class);
    }

    // HU03
    @Test
    void editar_conservaCodigoYRecalculaStockDisponible() {
        Equipo actual = equipo(1L, "LAP-001", 5, 3, EstadoEquipo.ACTIVO);
        when(equipoRepository.findByIdParaActualizar(1L)).thenReturn(Optional.of(actual));
        when(prestamoRepository.countByEquipoIdAndEstadoIn(eq(1L), anyCollection())).thenReturn(2L);
        when(equipoRepository.save(any(Equipo.class))).thenAnswer(inv -> inv.getArgument(0));
        Equipo datos = new Equipo(null, "OTRO", "Laptop HP", "Portátiles", 8, null, null);

        Equipo resultado = equipoService.editar(1L, datos);

        assertThat(resultado.getCodigo()).isEqualTo("LAP-001");
        assertThat(resultado.getNombre()).isEqualTo("Laptop HP");
        assertThat(resultado.getCategoria()).isEqualTo("Portátiles");
        assertThat(resultado.getStockTotal()).isEqualTo(8);
        assertThat(resultado.getStockDisponible()).isEqualTo(6);
    }

    @Test
    void editar_stockTotalMenorAUnidadesPrestadas_lanzaExcepcion() {
        Equipo actual = equipo(1L, "LAP-001", 5, 2, EstadoEquipo.ACTIVO);
        when(equipoRepository.findByIdParaActualizar(1L)).thenReturn(Optional.of(actual));
        when(prestamoRepository.countByEquipoIdAndEstadoIn(eq(1L), anyCollection())).thenReturn(3L);

        assertThatThrownBy(() -> equipoService.editar(1L, equipo(null, "LAP-001", 2, 0, null)))
            .isInstanceOf(ReglaNegocioException.class)
            .hasMessageContaining("3 unidades prestadas");
        verify(equipoRepository, never()).save(any());
    }

    // HU04
    @Test
    void darDeBaja_sinPrestamos_cambiaEstadoYNoPermiteRepetir() {
        Equipo actual = equipo(1L, "LAP-001", 5, 5, EstadoEquipo.ACTIVO);
        when(equipoRepository.findByIdParaActualizar(1L)).thenReturn(Optional.of(actual));
        when(prestamoRepository.existsByEquipoIdAndEstadoIn(eq(1L), anyCollection())).thenReturn(false);
        when(equipoRepository.save(any(Equipo.class))).thenAnswer(inv -> inv.getArgument(0));

        assertThat(equipoService.darDeBaja(1L).getEstado()).isEqualTo(EstadoEquipo.BAJA);
        assertThatThrownBy(() -> equipoService.darDeBaja(1L))
            .isInstanceOf(ReglaNegocioException.class)
            .hasMessage("El equipo ya está dado de baja");
    }

    // RN07
    @Test
    void darDeBaja_conPrestamosSinDevolver_lanzaExcepcion() {
        Equipo actual = equipo(1L, "LAP-001", 5, 4, EstadoEquipo.ACTIVO);
        when(equipoRepository.findByIdParaActualizar(1L)).thenReturn(Optional.of(actual));
        when(prestamoRepository.existsByEquipoIdAndEstadoIn(eq(1L), anyCollection())).thenReturn(true);

        assertThatThrownBy(() -> equipoService.darDeBaja(1L))
            .isInstanceOf(ReglaNegocioException.class)
            .hasMessageContaining("préstamos sin devolver");
        assertThat(actual.getEstado()).isEqualTo(EstadoEquipo.ACTIVO);
        verify(equipoRepository, never()).save(any());
    }
}
