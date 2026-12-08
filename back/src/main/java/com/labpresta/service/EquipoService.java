package com.labpresta.service;

import com.labpresta.model.Equipo;
import com.labpresta.repository.EquipoRepository;
import com.labpresta.repository.PrestamoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EquipoService {

    private final EquipoRepository equipoRepository;
    private final PrestamoRepository prestamoRepository;

    public List<Equipo> listar() {
        return equipoRepository.findAll();
    }

    public List<Equipo> buscar(String q) {
        return equipoRepository.findByNombreContainingIgnoreCaseOrCategoriaContainingIgnoreCase(q, q);
    }

    public Equipo registrar(Equipo equipo) {
        equipoRepository.findByCodigo(equipo.getCodigo()).ifPresent(e -> {
            throw new IllegalArgumentException("Código de equipo ya existe: " + equipo.getCodigo());
        });
        equipo.setStockDisponible(equipo.getStockTotal());
        return equipoRepository.save(equipo);
    }

    public Equipo editar(Long id, Equipo datos) {
        Equipo equipo = equipoRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Equipo no encontrado: " + id));
        equipo.setNombre(datos.getNombre());
        equipo.setCategoria(datos.getCategoria());
        equipo.setStockTotal(datos.getStockTotal());
        return equipoRepository.save(equipo);
    }

    public void darDeBaja(Long id) {
        Equipo equipo = equipoRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Equipo no encontrado: " + id));
        long activos = prestamoRepository.findByEstado(com.labpresta.model.Prestamo.EstadoPrestamo.ACTIVO)
            .stream().filter(p -> p.getEquipo().getId().equals(id)).count();
        if (activos > 0) {
            throw new IllegalStateException("No se puede dar de baja un equipo con préstamos activos (RN07)");
        }
        equipo.setEstado(Equipo.EstadoEquipo.BAJA);
        equipoRepository.save(equipo);
    }
}
