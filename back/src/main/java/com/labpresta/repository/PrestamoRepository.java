package com.labpresta.repository;

import com.labpresta.model.Prestamo;
import com.labpresta.model.Prestamo.EstadoPrestamo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;

public interface PrestamoRepository extends JpaRepository<Prestamo, Long> {

    List<Prestamo> findByEstadoOrderByFechaLimiteAscIdAsc(EstadoPrestamo estado);

    List<Prestamo> findByEstadoOrderByFechaDevolucionDescIdDesc(EstadoPrestamo estado);

    // HU11: historial ordenado por fecha, del más reciente al más antiguo
    List<Prestamo> findByEstudianteIdOrderByFechaPrestamoDescIdDesc(Long estudianteId);

    long countByEstudianteIdAndEstado(Long estudianteId, EstadoPrestamo estado);

    long countByEstado(EstadoPrestamo estado);

    // RN07: préstamos sin devolver de un equipo (activos o vencidos)
    boolean existsByEquipoIdAndEstadoIn(Long equipoId, Collection<EstadoPrestamo> estados);

    long countByEquipoIdAndEstadoIn(Long equipoId, Collection<EstadoPrestamo> estados);

    // RN08: un préstamo activo cuya fecha límite ya pasó pasa a vencido
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
        UPDATE Prestamo p SET p.estado = :vencido
        WHERE p.estado = :activo AND p.fechaLimite < :hoy
        """)
    int actualizarEstadoVencidos(@Param("hoy") LocalDate hoy,
                                 @Param("activo") EstadoPrestamo activo,
                                 @Param("vencido") EstadoPrestamo vencido);

    default int marcarVencidos(LocalDate hoy) {
        return actualizarEstadoVencidos(hoy, EstadoPrestamo.ACTIVO, EstadoPrestamo.VENCIDO);
    }
}
