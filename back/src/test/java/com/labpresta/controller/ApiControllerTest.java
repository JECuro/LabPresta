package com.labpresta.controller;

import com.labpresta.dto.ResumenPanel;
import com.labpresta.exception.RecursoNoEncontradoException;
import com.labpresta.exception.ReglaNegocioException;
import com.labpresta.model.Equipo;
import com.labpresta.model.Prestamo.EstadoPrestamo;
import com.labpresta.service.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Pruebas de la capa REST: códigos HTTP y formato {"error": "..."} del control de excepciones.
 */
@WebMvcTest
class ApiControllerTest {

    @Autowired
    private MockMvc mvc;

    @MockBean
    private EquipoService equipoService;
    @MockBean
    private EstudianteService estudianteService;
    @MockBean
    private PrestamoService prestamoService;
    @MockBean
    private PanelService panelService;

    @Test
    void registrarEquipo_valido_responde201() throws Exception {
        when(equipoService.registrar(any(Equipo.class)))
            .thenReturn(new Equipo(1L, "LAP-001", "Laptop", "Laptops", 5, 5, Equipo.EstadoEquipo.ACTIVO));

        mvc.perform(post("/api/equipos").contentType(MediaType.APPLICATION_JSON)
                .content("{\"codigo\":\"LAP-001\",\"nombre\":\"Laptop\",\"categoria\":\"Laptops\",\"stockTotal\":5}"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.id").value(1))
            .andExpect(jsonPath("$.stockDisponible").value(5))
            .andExpect(jsonPath("$.estado").value("ACTIVO"));
    }

    @Test
    void registrarEquipo_sinCodigo_responde400() throws Exception {
        mvc.perform(post("/api/equipos").contentType(MediaType.APPLICATION_JSON)
                .content("{\"codigo\":\"\",\"nombre\":\"Laptop\",\"categoria\":\"Laptops\",\"stockTotal\":5}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("El código es obligatorio"));
        verify(equipoService, never()).registrar(any());
    }

    @Test
    void historialEstudianteInexistente_responde404() throws Exception {
        when(prestamoService.historialEstudiante(99L))
            .thenThrow(new RecursoNoEncontradoException("Estudiante no encontrado: 99"));

        mvc.perform(get("/api/estudiantes/99/prestamos"))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.error").value("Estudiante no encontrado: 99"));
    }

    @Test
    void registrarPrestamo_reglaIncumplida_responde422() throws Exception {
        when(prestamoService.registrar(1L, 10L))
            .thenThrow(new ReglaNegocioException("El estudiante ya tiene 2 préstamos activos"));

        mvc.perform(post("/api/prestamos").contentType(MediaType.APPLICATION_JSON)
                .content("{\"estudianteId\":1,\"equipoId\":10}"))
            .andExpect(status().isUnprocessableEntity())
            .andExpect(jsonPath("$.error").value("El estudiante ya tiene 2 préstamos activos"));
    }

    @Test
    void registrarPrestamo_sinEquipo_responde400() throws Exception {
        mvc.perform(post("/api/prestamos").contentType(MediaType.APPLICATION_JSON)
                .content("{\"estudianteId\":1}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("El equipo es obligatorio"));
        verify(prestamoService, never()).registrar(any(), any());
    }

    @Test
    void listarPrestamos_porEstado_aceptaMinusculasYRechazaInvalido() throws Exception {
        when(prestamoService.listar(EstadoPrestamo.VENCIDO)).thenReturn(List.of());

        mvc.perform(get("/api/prestamos").param("estado", "vencido"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$").isArray());
        mvc.perform(get("/api/prestamos").param("estado", "perdido"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").exists());
        verify(prestamoService).listar(EstadoPrestamo.VENCIDO);
    }

    @Test
    void resumenPanel_responde200ConIndicadores() throws Exception {
        when(panelService.resumen()).thenReturn(new ResumenPanel(12, 40, 7, 2));

        mvc.perform(get("/api/panel/resumen"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalEquipos").value(12))
            .andExpect(jsonPath("$.unidadesDisponibles").value(40))
            .andExpect(jsonPath("$.prestamosActivos").value(7))
            .andExpect(jsonPath("$.prestamosVencidos").value(2));
    }

    @Test
    void errorInesperado_responde500ConMensajeGenerico() throws Exception {
        when(equipoService.listar(null)).thenThrow(new RuntimeException("fallo de conexión"));

        mvc.perform(get("/api/equipos"))
            .andExpect(status().isInternalServerError())
            .andExpect(jsonPath("$.error").value("Ocurrió un error inesperado"));
    }
}
