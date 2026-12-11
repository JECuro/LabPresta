package com.labpresta.service;

import com.labpresta.exception.RecursoNoEncontradoException;
import com.labpresta.exception.ReglaNegocioException;
import com.labpresta.model.Equipo;
import com.labpresta.model.Equipo.EstadoEquipo;
import com.labpresta.model.Estudiante;
import com.labpresta.model.Prestamo;
import com.labpresta.model.Prestamo.EstadoPrestamo;
import com.labpresta.repository.EquipoRepository;
import com.labpresta.repository.EstudianteRepository;
import com.labpresta.repository.PrestamoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;

import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PrestamoServiceTest {

    private static final ZoneId LIMA = ZoneId.of("America/Lima");
    private static final LocalDate HOY = LocalDate.of(2026, 12, 10);

    @Mock
    private PrestamoRepository prestamoRepository;
    @Mock
    private EquipoRepository equipoRepository;
    @Mock
    private EstudianteRepository estudianteRepository;

    private PrestamoService prestamoService;
    private Estudiante estudiante;

    @BeforeEach
    void setUp() {
        Clock clock = Clock.fixed(HOY.atStartOfDay(LIMA).plusHours(10).toInstant(), LIMA);
        prestamoService = new PrestamoService(prestamoRepository, equipoRepository, estudianteRepository, clock);
        estudiante = new Estudiante(1L, "E001", "Ana", "Pérez", "Electrónica", "ana@horizonte.edu.pe");
    }

    private Equipo equipo(int disponible, EstadoEquipo estado) {
        return new Equipo(10L, "LAP-001", "Laptop", "Laptops", 5, disponible, estado);
    }

    private void prepararRegistro(Equipo equipo, long activos, long vencidos) {
        when(estudianteRepository.findById(1L)).thenReturn(Optional.of(estudiante));
        when(equipoRepository.findByIdParaActualizar(10L)).thenReturn(Optional.of(equipo));
        lenient().when(prestamoRepository.countByEstudianteIdAndEstado(1L, EstadoPrestamo.ACTIVO)).thenReturn(activos);
        lenient().when(prestamoRepository.countByEstudianteIdAndEstado(1L, EstadoPrestamo.VENCIDO)).thenReturn(vencidos);
    }

    // CP03 / RN05 / RN06
    @Test
    void registrar_conStockDisponible_creaPrestamoYDescuentaStock() {
        Equipo equipo = equipo(3, EstadoEquipo.ACTIVO);
        prepararRegistro(equipo, 1, 0);
        when(prestamoRepository.save(any(Prestamo.class))).thenAnswer(inv -> inv.getArgument(0));

        Prestamo resultado = prestamoService.registrar(1L, 10L);

        assertThat(equipo.getStockDisponible()).isEqualTo(2);
        assertThat(resultado.getEstado()).isEqualTo(EstadoPrestamo.ACTIVO);
        assertThat(resultado.getFechaPrestamo()).isEqualTo(HOY);
        assertThat(resultado.getFechaLimite()).isEqualTo(HOY.plusDays(3));
        assertThat(resultado.getEstudiante()).isSameAs(estudiante);
        verify(prestamoRepository).marcarVencidos(HOY);
        verify(equipoRepository).save(equipo);
    }

    // CP04 / RN02
    @Test
    void registrar_sinStock_lanzaExcepcion() {
        prepararRegistro(equipo(0, EstadoEquipo.ACTIVO), 0, 0);

        assertThatThrownBy(() -> prestamoService.registrar(1L, 10L))
            .isInstanceOf(ReglaNegocioException.class)
            .hasMessageContaining("no tiene stock disponible");
        verify(prestamoRepository, never()).save(any());
    }

    // RN02
    @Test
    void registrar_equipoDadoDeBaja_lanzaExcepcion() {
        prepararRegistro(equipo(5, EstadoEquipo.BAJA), 0, 0);

        assertThatThrownBy(() -> prestamoService.registrar(1L, 10L))
            .isInstanceOf(ReglaNegocioException.class)
            .hasMessageContaining("dado de baja");
        verify(prestamoRepository, never()).save(any());
    }

    // CP05 / RN03
    @Test
    void registrar_estudianteConDosPrestamosActivos_lanzaExcepcion() {
        Equipo equipo = equipo(3, EstadoEquipo.ACTIVO);
        prepararRegistro(equipo, 2, 0);

        assertThatThrownBy(() -> prestamoService.registrar(1L, 10L))
            .isInstanceOf(ReglaNegocioException.class)
            .hasMessage("El estudiante ya tiene 2 préstamos activos");
        assertThat(equipo.getStockDisponible()).isEqualTo(3);
        verify(prestamoRepository, never()).save(any());
    }

    // RN04
    @Test
    void registrar_estudianteConPrestamoVencido_lanzaExcepcion() {
        prepararRegistro(equipo(3, EstadoEquipo.ACTIVO), 0, 1);

        assertThatThrownBy(() -> prestamoService.registrar(1L, 10L))
            .isInstanceOf(ReglaNegocioException.class)
            .hasMessageContaining("préstamo vencido");
        verify(prestamoRepository, never()).save(any());
    }

    @Test
    void registrar_estudianteInexistente_lanzaRecursoNoEncontrado() {
        when(estudianteRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> prestamoService.registrar(99L, 10L))
            .isInstanceOf(RecursoNoEncontradoException.class)
            .hasMessage("Estudiante no encontrado: 99");
    }

    @Test
    void registrar_equipoInexistente_lanzaRecursoNoEncontrado() {
        when(estudianteRepository.findById(1L)).thenReturn(Optional.of(estudiante));
        when(equipoRepository.findByIdParaActualizar(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> prestamoService.registrar(1L, 99L))
            .isInstanceOf(RecursoNoEncontradoException.class)
            .hasMessage("Equipo no encontrado: 99");
    }

    // CP06 / HU08: también se devuelven préstamos vencidos
    @Test
    void registrarDevolucion_prestamoVencido_marcaDevueltoYAumentaStock() {
        Equipo equipo = equipo(2, EstadoEquipo.ACTIVO);
        Prestamo prestamo = new Prestamo(5L, estudiante, equipo, HOY.minusDays(5), HOY.minusDays(2), null, EstadoPrestamo.VENCIDO);
        when(prestamoRepository.findById(5L)).thenReturn(Optional.of(prestamo));
        when(equipoRepository.findByIdParaActualizar(10L)).thenReturn(Optional.of(equipo));
        when(prestamoRepository.save(any(Prestamo.class))).thenAnswer(inv -> inv.getArgument(0));

        Prestamo resultado = prestamoService.registrarDevolucion(5L);

        assertThat(resultado.getEstado()).isEqualTo(EstadoPrestamo.DEVUELTO);
        assertThat(resultado.getFechaDevolucion()).isEqualTo(HOY);
        assertThat(equipo.getStockDisponible()).isEqualTo(3);
    }

    @Test
    void registrarDevolucion_prestamoYaDevuelto_lanzaExcepcionYNoCambiaStock() {
        Equipo equipo = equipo(2, EstadoEquipo.ACTIVO);
        Prestamo prestamo = new Prestamo(5L, estudiante, equipo, HOY.minusDays(2), HOY.plusDays(1), HOY, EstadoPrestamo.DEVUELTO);
        when(prestamoRepository.findById(5L)).thenReturn(Optional.of(prestamo));

        assertThatThrownBy(() -> prestamoService.registrarDevolucion(5L))
            .isInstanceOf(ReglaNegocioException.class)
            .hasMessage("El préstamo ya fue devuelto");
        assertThat(equipo.getStockDisponible()).isEqualTo(2);
        verify(equipoRepository, never()).save(any());
    }

    @Test
    void registrarDevolucion_prestamoOEquipoInexistente_lanzaRecursoNoEncontrado() {
        when(prestamoRepository.findById(99L)).thenReturn(Optional.empty());
        Prestamo prestamo = new Prestamo(6L, estudiante, equipo(1, EstadoEquipo.ACTIVO), HOY, HOY.plusDays(3), null, EstadoPrestamo.ACTIVO);
        when(prestamoRepository.findById(6L)).thenReturn(Optional.of(prestamo));
        when(equipoRepository.findByIdParaActualizar(10L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> prestamoService.registrarDevolucion(99L))
            .isInstanceOf(RecursoNoEncontradoException.class)
            .hasMessage("Préstamo no encontrado: 99");
        assertThatThrownBy(() -> prestamoService.registrarDevolucion(6L))
            .isInstanceOf(RecursoNoEncontradoException.class)
            .hasMessage("Equipo no encontrado");
    }

    // HU09 / HU10
    @Test
    void listar_porEstado_actualizaVencidosYConsultaSegunEstado() {
        List<Prestamo> activos = List.of(new Prestamo());
        List<Prestamo> vencidos = List.of(new Prestamo(), new Prestamo());
        List<Prestamo> devueltos = List.of(new Prestamo());
        List<Prestamo> todos = List.of(new Prestamo(), new Prestamo(), new Prestamo(), new Prestamo());
        when(prestamoRepository.findByEstadoOrderByFechaLimiteAscIdAsc(EstadoPrestamo.ACTIVO)).thenReturn(activos);
        when(prestamoRepository.findByEstadoOrderByFechaLimiteAscIdAsc(EstadoPrestamo.VENCIDO)).thenReturn(vencidos);
        when(prestamoRepository.findByEstadoOrderByFechaDevolucionDescIdDesc(EstadoPrestamo.DEVUELTO)).thenReturn(devueltos);
        when(prestamoRepository.findAll(any(Sort.class))).thenReturn(todos);

        assertThat(prestamoService.listar(EstadoPrestamo.ACTIVO)).isEqualTo(activos);
        assertThat(prestamoService.listar(EstadoPrestamo.VENCIDO)).isEqualTo(vencidos);
        assertThat(prestamoService.listar(EstadoPrestamo.DEVUELTO)).isEqualTo(devueltos);
        assertThat(prestamoService.listar(null)).isEqualTo(todos);
        verify(prestamoRepository, times(4)).marcarVencidos(HOY);
    }

    // HU11
    @Test
    void historialEstudiante_devuelveOrdenadoYValidaExistencia() {
        List<Prestamo> historial = List.of(new Prestamo(), new Prestamo());
        when(estudianteRepository.existsById(1L)).thenReturn(true);
        when(estudianteRepository.existsById(99L)).thenReturn(false);
        when(prestamoRepository.findByEstudianteIdOrderByFechaPrestamoDescIdDesc(1L)).thenReturn(historial);

        assertThat(prestamoService.historialEstudiante(1L)).isEqualTo(historial);
        assertThatThrownBy(() -> prestamoService.historialEstudiante(99L))
            .isInstanceOf(RecursoNoEncontradoException.class)
            .hasMessage("Estudiante no encontrado: 99");
    }

    // CP07 / RN08
    @Test
    void actualizarVencidos_usaFechaActualYDevuelveCantidad() {
        when(prestamoRepository.marcarVencidos(HOY)).thenReturn(3, 0);

        assertThat(prestamoService.actualizarVencidos()).isEqualTo(3);
        assertThat(prestamoService.actualizarVencidos()).isZero();
    }
}
