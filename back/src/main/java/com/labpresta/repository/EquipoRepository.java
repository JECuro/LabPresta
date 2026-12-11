package com.labpresta.repository;

import com.labpresta.model.Equipo;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface EquipoRepository extends JpaRepository<Equipo, Long> {

    boolean existsByCodigoIgnoreCase(String codigo);

    List<Equipo> findAllByOrderByIdAsc();

    // HU02: búsqueda por código, nombre o categoría
    @Query("""
        SELECT e FROM Equipo e
        WHERE LOWER(e.codigo) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(e.nombre) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(e.categoria) LIKE LOWER(CONCAT('%', :q, '%'))
        ORDER BY e.id
        """)
    List<Equipo> buscar(@Param("q") String q);

    // Bloquea la fila para que dos préstamos simultáneos no descuenten el mismo stock
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT e FROM Equipo e WHERE e.id = :id")
    Optional<Equipo> findByIdParaActualizar(@Param("id") Long id);

    long countByEstado(Equipo.EstadoEquipo estado);

    @Query("SELECT COALESCE(SUM(e.stockDisponible), 0) FROM Equipo e WHERE e.estado = :estado")
    long sumarStockDisponible(@Param("estado") Equipo.EstadoEquipo estado);
}
