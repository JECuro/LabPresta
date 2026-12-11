package com.labpresta.service;

import com.labpresta.exception.RecursoNoEncontradoException;
import com.labpresta.exception.ReglaNegocioException;
import com.labpresta.model.Equipo;
import com.labpresta.model.Prestamo.EstadoPrestamo;
import com.labpresta.repository.EquipoRepository;
import com.labpresta.repository.PrestamoRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumSet;
import java.util.List;
import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
public class EquipoService {

    private static final Set<EstadoPrestamo> SIN_DEVOLVER = EnumSet.of(EstadoPrestamo.ACTIVO, EstadoPrestamo.VENCIDO);

    private final EquipoRepository equipoRepository;
    private final PrestamoRepository prestamoRepository;

    // HU02: listar y buscar por código, nombre o categoría
    @Transactional(readOnly = true)
    public List<Equipo> listar(String q) {
        if (q == null || q.isBlank()) {
            return equipoRepository.findAllByOrderByIdAsc();
        }
        return equipoRepository.buscar(q.trim());
    }

    @Transactional(readOnly = true)
    public Equipo obtener(Long id) {
        return equipoRepository.findById(id)
            .orElseThrow(() -> new RecursoNoEncontradoException("Equipo no encontrado: " + id));
    }

    // HU01
    @Transactional
    public Equipo registrar(Equipo datos) {
        String codigo = datos.getCodigo().trim();
        // RN01: código único
        if (equipoRepository.existsByCodigoIgnoreCase(codigo)) {
            throw new ReglaNegocioException("Ya existe un equipo con el código " + codigo);
        }
        Equipo equipo = new Equipo();
        equipo.setCodigo(codigo);
        equipo.setNombre(datos.getNombre().trim());
        equipo.setCategoria(datos.getCategoria().trim());
        equipo.setStockTotal(datos.getStockTotal());
        equipo.setStockDisponible(datos.getStockTotal());
        equipo.setEstado(Equipo.EstadoEquipo.ACTIVO);
        Equipo guardado = equipoRepository.save(equipo);
        log.info("Equipo registrado: {} ({})", guardado.getCodigo(), guardado.getId());
        return guardado;
    }

    // HU03: el código no se modifica; el stock disponible se recalcula
    @Transactional
    public Equipo editar(Long id, Equipo datos) {
        Equipo equipo = equipoRepository.findByIdParaActualizar(id)
            .orElseThrow(() -> new RecursoNoEncontradoException("Equipo no encontrado: " + id));
        int prestados = (int) prestamoRepository.countByEquipoIdAndEstadoIn(id, SIN_DEVOLVER);
        if (datos.getStockTotal() < prestados) {
            throw new ReglaNegocioException(
                "El stock total no puede ser menor a las " + prestados + " unidades prestadas");
        }
        equipo.setNombre(datos.getNombre().trim());
        equipo.setCategoria(datos.getCategoria().trim());
        equipo.setStockTotal(datos.getStockTotal());
        equipo.setStockDisponible(datos.getStockTotal() - prestados);
        Equipo guardado = equipoRepository.save(equipo);
        log.info("Equipo editado: {} ({})", guardado.getCodigo(), guardado.getId());
        return guardado;
    }

    // HU04
    @Transactional
    public Equipo darDeBaja(Long id) {
        Equipo equipo = equipoRepository.findByIdParaActualizar(id)
            .orElseThrow(() -> new RecursoNoEncontradoException("Equipo no encontrado: " + id));
        if (equipo.getEstado() == Equipo.EstadoEquipo.BAJA) {
            throw new ReglaNegocioException("El equipo ya está dado de baja");
        }
        // RN07: no se da de baja con préstamos sin devolver
        if (prestamoRepository.existsByEquipoIdAndEstadoIn(id, SIN_DEVOLVER)) {
            throw new ReglaNegocioException("No se puede dar de baja un equipo con préstamos sin devolver");
        }
        equipo.setEstado(Equipo.EstadoEquipo.BAJA);
        Equipo guardado = equipoRepository.save(equipo);
        log.info("Equipo dado de baja: {} ({})", guardado.getCodigo(), guardado.getId());
        return guardado;
    }
}
