package com.sena.sistema_aprendices.repository;

import com.sena.sistema_aprendices.dto.AprendicesPorFicha;
import com.sena.sistema_aprendices.model.Aprendiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface AprendizRepository extends JpaRepository<Aprendiz, Long> {
    boolean existsByDocumento(String documento);
    boolean existsByDocumentoAndIdNot(String documento, Long id);
    boolean existsByEmail(String email);
    boolean existsByEmailAndIdNot(String email, Long id);
    List<Aprendiz> findByFichaId(Long fichaId);

    @Query("select new com.sena.sistema_aprendices.dto.AprendicesPorFicha(f.numero, f.programa, count(a)) " +
           "from Ficha f left join Aprendiz a on a.ficha = f group by f.numero, f.programa order by f.numero")
    List<AprendicesPorFicha> aprendicesPorFicha();
}
