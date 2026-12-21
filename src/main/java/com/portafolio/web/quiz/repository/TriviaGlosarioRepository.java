package com.portafolio.web.quiz.repository;

import com.portafolio.web.quiz.model.TriviaGlosarioItem;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TriviaGlosarioRepository extends JpaRepository<TriviaGlosarioItem, Long> {

    List<TriviaGlosarioItem> findByAprobadoTrueOrderByFechaCreacionDesc();

    List<TriviaGlosarioItem> findByAprobadoFalseOrderByFechaCreacionDesc();
}
