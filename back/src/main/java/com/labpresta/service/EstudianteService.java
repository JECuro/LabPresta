package com.labpresta.service;

import com.labpresta.exception.RecursoNoEncontradoException;
import com.labpresta.exception.ReglaNegocioException;
import com.labpresta.model.Estudiante;
import com.labpresta.repository.EstudianteRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class EstudianteService {

    private final EstudianteRepository estudianteRepository;

    // HU06: listar y buscar por código, nombres o apellidos
    @Transactional(readOnly = true)
    public List<Estudiante> listar(String q) {
        if (q == null || q.isBlank()) {
            return estudianteRepository.findAllByOrderByIdAsc();
        }
        return estudianteRepository.buscar(q.trim());
    }

    @Transactional(readOnly = true)
    public Estudiante obtener(Long id) {
        return estudianteRepository.findById(id)
            .orElseThrow(() -> new RecursoNoEncontradoException("Estudiante no encontrado: " + id));
    }

    // HU05
    @Transactional
    public Estudiante registrar(Estudiante datos) {
        String codigo = datos.getCodigo().trim();
        // RN01: código único
        if (estudianteRepository.existsByCodigoIgnoreCase(codigo)) {
            throw new ReglaNegocioException("Ya existe un estudiante con el código " + codigo);
        }
        Estudiante estudiante = new Estudiante();
        estudiante.setCodigo(codigo);
        copiarDatos(datos, estudiante);
        Estudiante guardado = estudianteRepository.save(estudiante);
        log.info("Estudiante registrado: {} ({})", guardado.getCodigo(), guardado.getId());
        return guardado;
    }

    // HU06: el código no se modifica
    @Transactional
    public Estudiante editar(Long id, Estudiante datos) {
        Estudiante estudiante = obtener(id);
        copiarDatos(datos, estudiante);
        Estudiante guardado = estudianteRepository.save(estudiante);
        log.info("Estudiante editado: {} ({})", guardado.getCodigo(), guardado.getId());
        return guardado;
    }

    private void copiarDatos(Estudiante origen, Estudiante destino) {
        destino.setNombres(origen.getNombres().trim());
        destino.setApellidos(origen.getApellidos().trim());
        destino.setCarrera(origen.getCarrera().trim());
        destino.setCorreo(origen.getCorreo().trim().toLowerCase());
    }
}
