package com.sena.sistema_aprendices.repository;

import com.sena.sistema_aprendices.dto.AprendicesPorFicha;
import com.sena.sistema_aprendices.model.Aprendiz;
import com.sena.sistema_aprendices.model.EstadoAprendiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface AprendizRepository extends JpaRepository<Aprendiz, Long> {
    boolean existsByNumeroDocumento(String numeroDocumento);
    boolean existsByNumeroDocumentoAndIdNot(String numeroDocumento, Long id);
    boolean existsByCorreo(String correo);
    boolean existsByCorreoAndIdNot(String correo, Long id);
    List<Aprendiz> findByFichaId(Long fichaId);
    boolean existsByFichaId(Long fichaId);
    long countByEstado(EstadoAprendiz estado);

    @Query("select new com.sena.sistema_aprendices.dto.AprendicesPorFicha(f.numeroFicha, f.programa, count(a)) " +
           "from Ficha f left join Aprendiz a on a.ficha = f group by f.numeroFicha, f.programa order by f.numeroFicha")
    List<AprendicesPorFicha> aprendicesPorFicha();
}
