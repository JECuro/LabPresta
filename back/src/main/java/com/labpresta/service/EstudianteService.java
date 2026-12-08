package com.labpresta.service;

import com.labpresta.model.Estudiante;
import com.labpresta.repository.EstudianteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EstudianteService {

    private final EstudianteRepository estudianteRepository;

    public List<Estudiante> listar() {
        return estudianteRepository.findAll();
    }

    public Estudiante registrar(Estudiante estudiante) {
        estudianteRepository.findByCodigo(estudiante.getCodigo()).ifPresent(e -> {
            throw new IllegalArgumentException("Código de estudiante ya existe: " + estudiante.getCodigo());
        });
        return estudianteRepository.save(estudiante);
    }

    public Estudiante editar(Long id, Estudiante datos) {
        Estudiante estudiante = estudianteRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Estudiante no encontrado: " + id));
        estudiante.setNombres(datos.getNombres());
        estudiante.setApellidos(datos.getApellidos());
        estudiante.setCarrera(datos.getCarrera());
        estudiante.setCorreo(datos.getCorreo());
        return estudianteRepository.save(estudiante);
    }

    public Estudiante buscarPorId(Long id) {
        return estudianteRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Estudiante no encontrado: " + id));
    }
}
