package com.sena.sistema_aprendices.repository;

import com.sena.sistema_aprendices.dto.PromedioPorFicha;
import com.sena.sistema_aprendices.model.Evaluacion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;

public interface EvaluacionRepository extends JpaRepository<Evaluacion, Long> {
    List<Evaluacion> findByAprendizId(Long aprendizId);
    List<Evaluacion> findByCompetenciaId(Long competenciaId);
    boolean existsByAprendizId(Long aprendizId);
    boolean existsByCompetenciaId(Long competenciaId);
    boolean existsByInstructorId(Long instructorId);
    boolean existsByAprendizIdAndCompetenciaId(Long aprendizId, Long competenciaId);
    boolean existsByAprendizIdAndCompetenciaIdAndIdNot(Long aprendizId, Long competenciaId, Long id);
    long countByCalificacionGreaterThanEqual(BigDecimal valor);
    long countByCalificacionLessThan(BigDecimal valor);
    List<Evaluacion> findTop5ByOrderByFechaDescIdDesc();

    @Query("select avg(e.calificacion) from Evaluacion e")
    Double promedioGeneral();

    @Query("select new com.sena.sistema_aprendices.dto.PromedioPorFicha(f.numeroFicha, f.programa, avg(e.calificacion), count(e)) " +
           "from Ficha f left join Aprendiz a on a.ficha = f left join Evaluacion e on e.aprendiz = a " +
           "group by f.numeroFicha, f.programa order by f.numeroFicha")
    List<PromedioPorFicha> promedioPorFicha();
}
