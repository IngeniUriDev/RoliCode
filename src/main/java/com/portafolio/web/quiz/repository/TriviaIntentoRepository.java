package com.portafolio.web.quiz.repository;

import com.portafolio.web.quiz.model.TriviaIntento;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TriviaIntentoRepository extends JpaRepository<TriviaIntento, Long> {

    List<TriviaIntento> findTop15ByDispositivoIdOrderByFechaCreacionDesc(String dispositivoId);

    long countByDispositivoId(String dispositivoId);
}
