package com.sena.sistema_aprendices.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "fichas")
@Getter @Setter
public class Ficha {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 20)
    private String numero;

    @Column(nullable = false, length = 150)
    private String programa;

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
}
