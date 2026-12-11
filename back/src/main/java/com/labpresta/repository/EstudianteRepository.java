package com.labpresta.repository;

import com.labpresta.model.Estudiante;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface EstudianteRepository extends JpaRepository<Estudiante, Long> {

    boolean existsByCodigoIgnoreCase(String codigo);

    List<Estudiante> findAllByOrderByIdAsc();

    // HU06: búsqueda por código, nombres o apellidos
    @Query("""
        SELECT e FROM Estudiante e
        WHERE LOWER(e.codigo) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(e.nombres) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(e.apellidos) LIKE LOWER(CONCAT('%', :q, '%'))
        ORDER BY e.id
        """)
    List<Estudiante> buscar(@Param("q") String q);
}
