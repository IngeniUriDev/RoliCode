package com.portafolio.web.quiz.repository;

import com.portafolio.web.quiz.model.TriviaFallo;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TriviaFalloRepository extends JpaRepository<TriviaFallo, Long> {

    Optional<TriviaFallo> findByDispositivoIdAndPreguntaId(String dispositivoId, Long preguntaId);

    // JOIN FETCH evita el problema N+1 de Hibernate al cargar las preguntas asociadas a los fallos
    @Query("SELECT f FROM TriviaFallo f JOIN FETCH f.pregunta WHERE f.dispositivoId = :dispositivoId AND f.dominada = false ORDER BY f.vecesFallada DESC, f.ultimoIntento DESC")
    List<TriviaFallo> findPendientesConPregunta(@Param("dispositivoId") String dispositivoId);

    long countByDispositivoIdAndDominadaFalse(String dispositivoId);
}
