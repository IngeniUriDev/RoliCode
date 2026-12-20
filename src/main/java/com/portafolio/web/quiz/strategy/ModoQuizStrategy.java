package com.portafolio.web.quiz.strategy;

import com.portafolio.web.quiz.model.ModoQuiz;
import com.portafolio.web.quiz.model.TriviaPregunta;
import java.util.List;

/**
 * Patrón de Comportamiento: STRATEGY.
 * Define el contrato común para seleccionar preguntas según el modo de juego.
 */
public interface ModoQuizStrategy {

    ModoQuiz soporta();

    List<TriviaPregunta> seleccionarPreguntas(SolicitudSesion solicitud);
}
