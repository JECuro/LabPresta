package com.labpresta.service;

import com.labpresta.model.*;
import com.labpresta.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PrestamoService {

    private static final int MAX_PRESTAMOS_ACTIVOS = 2;
    private static final int PLAZO_DIAS = 3;

    private final PrestamoRepository prestamoRepository;
    private final EquipoRepository equipoRepository;
    private final EstudianteRepository estudianteRepository;

    public Prestamo registrar(Long estudianteId, Long equipoId) {
        Estudiante estudiante = estudianteRepository.findById(estudianteId)
            .orElseThrow(() -> new IllegalArgumentException("Estudiante no encontrado"));
        Equipo equipo = equipoRepository.findById(equipoId)
            .orElseThrow(() -> new IllegalArgumentException("Equipo no encontrado"));

        // RN02: equipo disponible y activo
        if (equipo.getEstado() == Equipo.EstadoEquipo.BAJA || equipo.getStockDisponible() <= 0) {
            throw new IllegalStateException("Equipo no disponible para préstamo (RN02)");
        }
        // RN03: máximo 2 préstamos activos
        long activos = prestamoRepository.findByEstudianteAndEstado(estudiante, Prestamo.EstadoPrestamo.ACTIVO).size();
        if (activos >= MAX_PRESTAMOS_ACTIVOS) {
            throw new IllegalStateException("El estudiante ya tiene 2 préstamos activos (RN03)");
        }
        // RN04: sin préstamos vencidos
        long vencidos = prestamoRepository.findByEstudianteAndEstado(estudiante, Prestamo.EstadoPrestamo.VENCIDO).size();
        if (vencidos > 0) {
            throw new IllegalStateException("El estudiante tiene un préstamo vencido (RN04)");
        }

        // RN06: descontar stock
        equipo.setStockDisponible(equipo.getStockDisponible() - 1);
        equipoRepository.save(equipo);

        Prestamo prestamo = new Prestamo();
        prestamo.setEstudiante(estudiante);
        prestamo.setEquipo(equipo);
        prestamo.setFechaPrestamo(LocalDate.now());
        prestamo.setFechaLimite(LocalDate.now().plusDays(PLAZO_DIAS)); // RN05
        prestamo.setEstado(Prestamo.EstadoPrestamo.ACTIVO);
        return prestamoRepository.save(prestamo);
    }

    public Prestamo registrarDevolucion(Long id) {
        Prestamo prestamo = prestamoRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Préstamo no encontrado"));
        // RN06: aumentar stock
        Equipo equipo = prestamo.getEquipo();
        equipo.setStockDisponible(equipo.getStockDisponible() + 1);
        equipoRepository.save(equipo);

        prestamo.setFechaDevolucion(LocalDate.now());
        prestamo.setEstado(Prestamo.EstadoPrestamo.DEVUELTO);
        return prestamoRepository.save(prestamo);
    }

    public List<Prestamo> listarPorEstado(Prestamo.EstadoPrestamo estado) {
        return prestamoRepository.findByEstado(estado);
    }

    public List<Prestamo> historialEstudiante(Long estudianteId) {
        Estudiante estudiante = estudianteRepository.findById(estudianteId)
            .orElseThrow(() -> new IllegalArgumentException("Estudiante no encontrado"));
        return prestamoRepository.findByEstudiante(estudiante);
    }

    // RN08: marcar vencidos
    public void actualizarVencidos() {
        prestamoRepository.findByEstado(Prestamo.EstadoPrestamo.ACTIVO).forEach(p -> {
            if (p.getFechaLimite().isBefore(LocalDate.now())) {
                p.setEstado(Prestamo.EstadoPrestamo.VENCIDO);
                prestamoRepository.save(p);
            }
        });
    }
}
