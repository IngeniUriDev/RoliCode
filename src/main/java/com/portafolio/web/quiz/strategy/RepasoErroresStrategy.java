package com.portafolio.web.quiz.strategy;

import com.portafolio.web.quiz.model.ModoQuiz;
import com.portafolio.web.quiz.model.TriviaFallo;
import com.portafolio.web.quiz.model.TriviaPregunta;
import com.portafolio.web.quiz.repository.TriviaFalloRepository;
import java.util.List;
import org.springframework.stereotype.Component;

/**
 * Estrategia para Modo Repaso de Errores:
 * Prioriza las preguntas que el dispositivo ha fallado y aún no ha dominado.
 */
@Component
public class RepasoErroresStrategy implements ModoQuizStrategy {

    private final TriviaFalloRepository falloRepository;

    public RepasoErroresStrategy(TriviaFalloRepository falloRepository) {
        this.falloRepository = falloRepository;
    }

    @Override
    public ModoQuiz soporta() {
        return ModoQuiz.REPASO_ERRORES;
    }

    @Override
    public List<TriviaPregunta> seleccionarPreguntas(SolicitudSesion solicitud) {
        if (solicitud.dispositivoId() == null || solicitud.dispositivoId().isBlank()) {
            return List.of();
        }
        return falloRepository.findPendientesConPregunta(solicitud.dispositivoId())
                .stream()
                .map(TriviaFallo::getPregunta)
                .filter(p -> solicitud.categoria() == null || p.getCategoria() == solicitud.categoria())
                .limit(solicitud.cantidadNormalizada())
                .toList();
    }
}
