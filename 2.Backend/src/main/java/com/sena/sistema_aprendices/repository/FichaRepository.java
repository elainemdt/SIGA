package com.sena.sistema_aprendices.repository;

import com.sena.sistema_aprendices.model.Ficha;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FichaRepository extends JpaRepository<Ficha, Long> {
    boolean existsByNumeroFicha(String numeroFicha);
    boolean existsByNumeroFichaAndIdNot(String numeroFicha, Long id);
    boolean existsByInstructorLiderId(Long instructorId);
    boolean existsByCompetenciasId(Long competenciaId);
}
