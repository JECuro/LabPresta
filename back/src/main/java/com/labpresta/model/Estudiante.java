package com.labpresta.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;

@Entity
@Table(name = "estudiantes")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Estudiante {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "El código es obligatorio")
    @Size(max = 20, message = "El código admite como máximo 20 caracteres")
    @Column(unique = true, nullable = false, length = 20)
    private String codigo;

    @NotBlank(message = "Los nombres son obligatorios")
    @Size(max = 80, message = "Los nombres admiten como máximo 80 caracteres")
    @Column(nullable = false, length = 80)
    private String nombres;

    @NotBlank(message = "Los apellidos son obligatorios")
    @Size(max = 80, message = "Los apellidos admiten como máximo 80 caracteres")
    @Column(nullable = false, length = 80)
    private String apellidos;

    @NotBlank(message = "La carrera es obligatoria")
    @Size(max = 80, message = "La carrera admite como máximo 80 caracteres")
    @Column(nullable = false, length = 80)
    private String carrera;

    @NotBlank(message = "El correo es obligatorio")
    @Email(message = "El correo no tiene un formato válido")
    @Size(max = 100, message = "El correo admite como máximo 100 caracteres")
    @Column(nullable = false, length = 100)
    private String correo;
}
