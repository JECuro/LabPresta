package com.labpresta.repository;

import com.labpresta.model.Equipo;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface EquipoRepository extends JpaRepository<Equipo, Long> {
    Optional<Equipo> findByCodigo(String codigo);
    List<Equipo> findByEstado(Equipo.EstadoEquipo estado);
    List<Equipo> findByNombreContainingIgnoreCaseOrCategoriaContainingIgnoreCase(String nombre, String categoria);
}
