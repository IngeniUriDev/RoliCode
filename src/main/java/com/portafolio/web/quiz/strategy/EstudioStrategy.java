package com.portafolio.web.quiz.strategy;

import com.portafolio.web.quiz.model.ModoQuiz;
import com.portafolio.web.quiz.model.TriviaPregunta;
import com.portafolio.web.quiz.repository.TriviaPreguntaRepository;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import org.springframework.stereotype.Component;

/**
 * Estrategia para Modo Estudio: permite filtrar por categoría y/o dificultad.
 */
@Component
public class EstudioStrategy implements ModoQuizStrategy {

    private final TriviaPreguntaRepository preguntaRepository;

    public EstudioStrategy(TriviaPreguntaRepository preguntaRepository) {
        this.preguntaRepository = preguntaRepository;
    }

    @Override
    public ModoQuiz soporta() {
        return ModoQuiz.ESTUDIO;
    }

    @Override
    public List<TriviaPregunta> seleccionarPreguntas(SolicitudSesion solicitud) {
        List<TriviaPregunta> base;
        if (solicitud.categoria() != null && solicitud.dificultad() != null) {
            base = preguntaRepository.findByCategoriaAndDificultad(solicitud.categoria(), solicitud.dificultad());
        } else if (solicitud.categoria() != null) {
            base = preguntaRepository.findByCategoria(solicitud.categoria());
        } else if (solicitud.dificultad() != null) {
            base = preguntaRepository.findByDificultad(solicitud.dificultad());
        } else {
            base = preguntaRepository.findAll();
        }

        List<TriviaPregunta> mezcladas = new ArrayList<>(base);
        Collections.shuffle(mezcladas);
        return mezcladas.stream().limit(solicitud.cantidadNormalizada()).toList();
    }
}
