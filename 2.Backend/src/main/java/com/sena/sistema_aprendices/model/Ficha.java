package com.sena.sistema_aprendices.model;

import jakarta.persistence.*;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "fichas")
public class Ficha {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 20)
    private String numeroFicha;

    @Column(nullable = false, length = 150)
    private String programa;

    // Fechas de inicio y finalización de la formación
    @Column(nullable = false)
    private LocalDate fechaInicio;

    @Column(nullable = false)
    private LocalDate fechaFin;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Jornada jornada;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoFicha estado = EstadoFicha.ACTIVA;

    @ManyToOne
    @JoinColumn(name = "instructor_lider_id", nullable = false)
    private Instructor instructorLider;

    // Tabla intermedia ficha_competencia (7ª tabla)
    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(name = "ficha_competencia",
            joinColumns = @JoinColumn(name = "ficha_id"),
            inverseJoinColumns = @JoinColumn(name = "competencia_id"))
    private Set<Competencia> competencias = new HashSet<>();
    // Getters y setters para acceder a los atributos de la entidad.

    public Long getId() {
        return this.id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNumeroFicha() {
        return this.numeroFicha;
    }

    public void setNumeroFicha(String numeroFicha) {
        this.numeroFicha = numeroFicha;
    }

    public String getPrograma() {
        return this.programa;
    }

    public void setPrograma(String programa) {
        this.programa = programa;
    }

    public LocalDate getFechaInicio() {
        return this.fechaInicio;
    }

    public void setFechaInicio(LocalDate fechaInicio) {
        this.fechaInicio = fechaInicio;
    }

    public LocalDate getFechaFin() {
        return this.fechaFin;
    }

    public void setFechaFin(LocalDate fechaFin) {
        this.fechaFin = fechaFin;
    }

    public Jornada getJornada() {
        return this.jornada;
    }

    public void setJornada(Jornada jornada) {
        this.jornada = jornada;
    }

    public EstadoFicha getEstado() {
        return this.estado;
    }

    public void setEstado(EstadoFicha estado) {
        this.estado = estado;
    }

    public Instructor getInstructorLider() {
        return this.instructorLider;
    }

    public void setInstructorLider(Instructor instructorLider) {
        this.instructorLider = instructorLider;
    }

    public Set<Competencia> getCompetencias() {
        return this.competencias;
    }

    public void setCompetencias(Set<Competencia> competencias) {
        this.competencias = competencias;
    }
}
