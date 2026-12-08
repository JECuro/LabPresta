package com.labpresta.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;

@Entity
@Table(name = "equipos")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Equipo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(unique = true)
    private String codigo;

    @NotBlank
    private String nombre;

    @NotBlank
    private String categoria;

    @Min(0)
    private int stockTotal;

    @Min(0)
    private int stockDisponible;

    @Enumerated(EnumType.STRING)
    private EstadoEquipo estado = EstadoEquipo.ACTIVO;

    public enum EstadoEquipo {
        ACTIVO, BAJA
    }
}
