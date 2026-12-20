package com.portafolio.web.quiz.strategy;

import com.portafolio.web.quiz.model.ModoQuiz;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

/**
 * Patrón Creacional: FACTORY METHOD (combinado con Inyección de Dependencias de Spring).
 * Spring inyecta automáticamente todas las implementaciones de ModoQuizStrategy.
 * Si mañana agregas un nuevo modo (ej. RETO_DIARIO), no tienes que modificar esta clase (Principio OCP).
 */
@Component
public class QuizStrategyFactory {

    private final Map<ModoQuiz, ModoQuizStrategy> estrategias = new EnumMap<>(ModoQuiz.class);

    public QuizStrategyFactory(List<ModoQuizStrategy> listaEstrategias) {
        for (ModoQuizStrategy estrategia : listaEstrategias) {
            estrategias.put(estrategia.soporta(), estrategia);
        }
    }

    public ModoQuizStrategy obtener(ModoQuiz modo) {
        ModoQuiz modoSeguro = (modo != null) ? modo : ModoQuiz.ESTUDIO;
        ModoQuizStrategy estrategia = estrategias.get(modoSeguro);
        if (estrategia == null) {
            throw new IllegalArgumentException("No existe estrategia registrada para el modo: " + modoSeguro);
        }
        return estrategia;
    }
}
