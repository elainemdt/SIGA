package com.sena.sistema_aprendices.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "competencias")
public class Competencia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "El código es obligatorio")
    @Size(max = 30, message = "El código admite máximo 30 caracteres")
    @Column(nullable = false, unique = true, length = 30)
    private String codigo;

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 200, message = "El nombre admite máximo 200 caracteres")
    @Column(nullable = false, length = 200)
    private String nombre;

    @NotBlank(message = "La descripción es obligatoria")
    @Size(max = 500, message = "La descripción admite máximo 500 caracteres")
    @Column(length = 500)
    private String descripcion;

    @NotNull(message = "Las horas son obligatorias")
    @Min(value = 1, message = "La duración debe ser mayor que cero")
    @Column(nullable = false)
    private Integer duracionHoras;

    @NotNull(message = "El estado es obligatorio (ACTIVA o INACTIVA)")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoCompetencia estado = EstadoCompetencia.ACTIVA;
    // Getters y setters para acceder a los atributos de la entidad.

    public Long getId() {
        return this.id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCodigo() {
        return this.codigo;
    }

    public void setCodigo(String codigo) {
        this.codigo = codigo;
    }

    public String getNombre() {
        return this.nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getDescripcion() {
        return this.descripcion;
    }

    public void setDescripcion(String descripcion) {
        this.descripcion = descripcion;
    }

    public Integer getDuracionHoras() {
        return this.duracionHoras;
    }

    public void setDuracionHoras(Integer duracionHoras) {
        this.duracionHoras = duracionHoras;
    }

    public EstadoCompetencia getEstado() {
        return this.estado;
    }

    public void setEstado(EstadoCompetencia estado) {
        this.estado = estado;
    }
}
