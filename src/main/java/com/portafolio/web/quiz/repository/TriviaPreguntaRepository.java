package com.portafolio.web.quiz.repository;

import com.portafolio.web.quiz.model.CategoriaQuiz;
import com.portafolio.web.quiz.model.DificultadQuiz;
import com.portafolio.web.quiz.model.TriviaPregunta;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TriviaPreguntaRepository extends JpaRepository<TriviaPregunta, Long> {

    Optional<TriviaPregunta> findByCodigo(String codigo);

    boolean existsByCodigo(String codigo);

    List<TriviaPregunta> findByCategoria(CategoriaQuiz categoria);

    List<TriviaPregunta> findByDificultad(DificultadQuiz dificultad);

    List<TriviaPregunta> findByCategoriaAndDificultad(CategoriaQuiz categoria, DificultadQuiz dificultad);

    long countByCategoria(CategoriaQuiz categoria);
}
