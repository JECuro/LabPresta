package com.labpresta.repository;

import com.labpresta.model.Prestamo;
import com.labpresta.model.Estudiante;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PrestamoRepository extends JpaRepository<Prestamo, Long> {
    List<Prestamo> findByEstado(Prestamo.EstadoPrestamo estado);
    List<Prestamo> findByEstudianteAndEstado(Estudiante estudiante, Prestamo.EstadoPrestamo estado);
    List<Prestamo> findByEstudiante(Estudiante estudiante);
}
