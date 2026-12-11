package com.labpresta.service;

import com.labpresta.exception.RecursoNoEncontradoException;
import com.labpresta.exception.ReglaNegocioException;
import com.labpresta.model.Equipo;
import com.labpresta.model.Estudiante;
import com.labpresta.model.Prestamo;
import com.labpresta.model.Prestamo.EstadoPrestamo;
import com.labpresta.repository.EquipoRepository;
import com.labpresta.repository.EstudianteRepository;
import com.labpresta.repository.PrestamoRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class PrestamoService {

    static final int MAX_PRESTAMOS_ACTIVOS = 2; // RN03
    static final int PLAZO_DIAS = 3;            // RN05

    private final PrestamoRepository prestamoRepository;
    private final EquipoRepository equipoRepository;
    private final EstudianteRepository estudianteRepository;
    private final Clock clock;

    // HU07
    @Transactional
    public Prestamo registrar(Long estudianteId, Long equipoId) {
        actualizarVencidos();
        Estudiante estudiante = estudianteRepository.findById(estudianteId)
            .orElseThrow(() -> new RecursoNoEncontradoException("Estudiante no encontrado: " + estudianteId));
        Equipo equipo = equipoRepository.findByIdParaActualizar(equipoId)
            .orElseThrow(() -> new RecursoNoEncontradoException("Equipo no encontrado: " + equipoId));

        // RN02: equipo activo y con stock disponible
        if (equipo.getEstado() == Equipo.EstadoEquipo.BAJA) {
            throw new ReglaNegocioException("El equipo " + equipo.getCodigo() + " está dado de baja");
        }
        if (equipo.getStockDisponible() <= 0) {
            throw new ReglaNegocioException("El equipo " + equipo.getCodigo() + " no tiene stock disponible");
        }
        // RN03: máximo 2 préstamos activos
        if (prestamoRepository.countByEstudianteIdAndEstado(estudianteId, EstadoPrestamo.ACTIVO) >= MAX_PRESTAMOS_ACTIVOS) {
            throw new ReglaNegocioException("El estudiante ya tiene " + MAX_PRESTAMOS_ACTIVOS + " préstamos activos");
        }
        // RN04: sin préstamos vencidos
        if (prestamoRepository.countByEstudianteIdAndEstado(estudianteId, EstadoPrestamo.VENCIDO) > 0) {
            throw new ReglaNegocioException("El estudiante tiene un préstamo vencido sin devolver");
        }

        // RN06: al prestar el stock disponible disminuye en 1
        equipo.setStockDisponible(equipo.getStockDisponible() - 1);
        equipoRepository.save(equipo);

        LocalDate hoy = LocalDate.now(clock);
        Prestamo prestamo = new Prestamo();
        prestamo.setEstudiante(estudiante);
        prestamo.setEquipo(equipo);
        prestamo.setFechaPrestamo(hoy);
        prestamo.setFechaLimite(hoy.plusDays(PLAZO_DIAS)); // RN05
        prestamo.setEstado(EstadoPrestamo.ACTIVO);
        Prestamo guardado = prestamoRepository.save(prestamo);
        log.info("Préstamo registrado: {} -> estudiante {} equipo {} (límite {})",
            guardado.getId(), estudiante.getCodigo(), equipo.getCodigo(), guardado.getFechaLimite());
        return guardado;
    }

    // HU08: se pueden devolver préstamos activos o vencidos
    @Transactional
    public Prestamo registrarDevolucion(Long id) {
        Prestamo prestamo = prestamoRepository.findById(id)
            .orElseThrow(() -> new RecursoNoEncontradoException("Préstamo no encontrado: " + id));
        if (prestamo.getEstado() == EstadoPrestamo.DEVUELTO) {
            throw new ReglaNegocioException("El préstamo ya fue devuelto");
        }
        Equipo equipo = equipoRepository.findByIdParaActualizar(prestamo.getEquipo().getId())
            .orElseThrow(() -> new RecursoNoEncontradoException("Equipo no encontrado"));

        // RN06: al devolver el stock disponible aumenta en 1
        equipo.setStockDisponible(equipo.getStockDisponible() + 1);
        equipoRepository.save(equipo);

        prestamo.setEquipo(equipo);
        prestamo.setFechaDevolucion(LocalDate.now(clock));
        prestamo.setEstado(EstadoPrestamo.DEVUELTO);
        Prestamo guardado = prestamoRepository.save(prestamo);
        log.info("Devolución registrada: préstamo {} equipo {}", guardado.getId(), equipo.getCodigo());
        return guardado;
    }

    // HU09 y HU10: listado por estado; sin estado devuelve todos
    @Transactional
    public List<Prestamo> listar(EstadoPrestamo estado) {
        actualizarVencidos();
        if (estado == null) {
            return prestamoRepository.findAll(Sort.by(Sort.Direction.DESC, "id"));
        }
        if (estado == EstadoPrestamo.DEVUELTO) {
            return prestamoRepository.findByEstadoOrderByFechaDevolucionDescIdDesc(estado);
        }
        return prestamoRepository.findByEstadoOrderByFechaLimiteAscIdAsc(estado);
    }

    // HU11
    @Transactional
    public List<Prestamo> historialEstudiante(Long estudianteId) {
        if (!estudianteRepository.existsById(estudianteId)) {
            throw new RecursoNoEncontradoException("Estudiante no encontrado: " + estudianteId);
        }
        actualizarVencidos();
        return prestamoRepository.findByEstudianteIdOrderByFechaPrestamoDescIdDesc(estudianteId);
    }

    // RN08: un préstamo activo cuya fecha límite ya pasó se considera vencido
    @Transactional
    public int actualizarVencidos() {
        int cantidad = prestamoRepository.marcarVencidos(LocalDate.now(clock));
        if (cantidad > 0) {
            log.info("Préstamos marcados como vencidos: {}", cantidad);
        }
        return cantidad;
    }
}
