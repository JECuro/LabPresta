package com.labpresta.service;

import com.labpresta.exception.RecursoNoEncontradoException;
import com.labpresta.exception.ReglaNegocioException;
import com.labpresta.model.Estudiante;
import com.labpresta.repository.EstudianteRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EstudianteServiceTest {

    @Mock
    private EstudianteRepository estudianteRepository;
    @InjectMocks
    private EstudianteService estudianteService;

    private Estudiante estudiante(Long id, String codigo) {
        return new Estudiante(id, codigo, "Ana", "Pérez", "Computación e Informática", "ana@horizonte.edu.pe");
    }

    // HU05
    @Test
    void registrar_datosValidos_guardaYNormalizaCorreo() {
        Estudiante datos = new Estudiante(null, " E001 ", " Ana ", " Pérez ", "Electrónica", " ANA@Horizonte.edu.pe ");
        when(estudianteRepository.existsByCodigoIgnoreCase("E001")).thenReturn(false);
        when(estudianteRepository.save(any(Estudiante.class))).thenAnswer(inv -> inv.getArgument(0));

        Estudiante resultado = estudianteService.registrar(datos);

        assertThat(resultado.getCodigo()).isEqualTo("E001");
        assertThat(resultado.getNombres()).isEqualTo("Ana");
        assertThat(resultado.getCorreo()).isEqualTo("ana@horizonte.edu.pe");
    }

    // RN01
    @Test
    void registrar_codigoDuplicado_lanzaExcepcionYNoGuarda() {
        when(estudianteRepository.existsByCodigoIgnoreCase("E001")).thenReturn(true);

        assertThatThrownBy(() -> estudianteService.registrar(estudiante(null, "E001")))
            .isInstanceOf(ReglaNegocioException.class)
            .hasMessageContaining("E001");
        verify(estudianteRepository, never()).save(any());
    }

    // HU06
    @Test
    void listar_sinFiltroDevuelveTodosYConFiltroBusca() {
        List<Estudiante> todos = List.of(estudiante(1L, "E001"), estudiante(2L, "E002"));
        List<Estudiante> filtrados = List.of(estudiante(2L, "E002"));
        when(estudianteRepository.findAllByOrderByIdAsc()).thenReturn(todos);
        when(estudianteRepository.buscar("E002")).thenReturn(filtrados);

        assertThat(estudianteService.listar(null)).isEqualTo(todos);
        assertThat(estudianteService.listar("")).isEqualTo(todos);
        assertThat(estudianteService.listar(" E002 ")).isEqualTo(filtrados);
    }

    // HU06
    @Test
    void editar_actualizaDatosYConservaCodigo() {
        Estudiante actual = estudiante(1L, "E001");
        when(estudianteRepository.findById(1L)).thenReturn(Optional.of(actual));
        when(estudianteRepository.save(any(Estudiante.class))).thenAnswer(inv -> inv.getArgument(0));
        Estudiante datos = new Estudiante(null, "OTRO", "Ana María", "Pérez Ruiz", "Electrónica Industrial", "ana.maria@horizonte.edu.pe");

        Estudiante resultado = estudianteService.editar(1L, datos);

        assertThat(resultado.getCodigo()).isEqualTo("E001");
        assertThat(resultado.getNombres()).isEqualTo("Ana María");
        assertThat(resultado.getApellidos()).isEqualTo("Pérez Ruiz");
        assertThat(resultado.getCarrera()).isEqualTo("Electrónica Industrial");
        assertThat(resultado.getCorreo()).isEqualTo("ana.maria@horizonte.edu.pe");
    }

    @Test
    void estudianteInexistente_lanzaRecursoNoEncontrado() {
        when(estudianteRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> estudianteService.obtener(99L))
            .isInstanceOf(RecursoNoEncontradoException.class)
            .hasMessage("Estudiante no encontrado: 99");
        assertThatThrownBy(() -> estudianteService.editar(99L, estudiante(null, "E001")))
            .isInstanceOf(RecursoNoEncontradoException.class);
    }
}
