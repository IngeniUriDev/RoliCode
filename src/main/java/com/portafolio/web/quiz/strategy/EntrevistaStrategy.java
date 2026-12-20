package com.portafolio.web.quiz.strategy;

import com.portafolio.web.quiz.model.CategoriaQuiz;
import com.portafolio.web.quiz.model.ModoQuiz;
import com.portafolio.web.quiz.model.TriviaPregunta;
import com.portafolio.web.quiz.repository.TriviaPreguntaRepository;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

/**
 * Estrategia para Simulacro de Entrevista:
 * Mezcla preguntas de forma balanceada entre todas las categorías técnicas (round-robin).
 */
@Component
public class EntrevistaStrategy implements ModoQuizStrategy {

    private final TriviaPreguntaRepository preguntaRepository;

    public EntrevistaStrategy(TriviaPreguntaRepository preguntaRepository) {
        this.preguntaRepository = preguntaRepository;
    }

    @Override
    public ModoQuiz soporta() {
        return ModoQuiz.ENTREVISTA;
    }

    @Override
    public List<TriviaPregunta> seleccionarPreguntas(SolicitudSesion solicitud) {
        List<TriviaPregunta> todas = solicitud.dificultad() != null
                ? preguntaRepository.findByDificultad(solicitud.dificultad())
                : preguntaRepository.findAll();

        Map<CategoriaQuiz, List<TriviaPregunta>> porCategoria = new LinkedHashMap<>();
        for (TriviaPregunta p : todas) {
            porCategoria.computeIfAbsent(p.getCategoria(), k -> new ArrayList<>()).add(p);
        }
        porCategoria.values().forEach(Collections::shuffle);

        List<CategoriaQuiz> categorias = new ArrayList<>(porCategoria.keySet());
        Collections.shuffle(categorias);

        int limite = solicitud.cantidadNormalizada();
        List<TriviaPregunta> seleccionadas = new ArrayList<>(limite);
        int ronda = 0;
        boolean agregoAlgo;
        do {
            agregoAlgo = false;
            for (CategoriaQuiz cat : categorias) {
                List<TriviaPregunta> lista = porCategoria.get(cat);
                if (lista != null && ronda < lista.size() && seleccionadas.size() < limite) {
                    seleccionadas.add(lista.get(ronda));
                    agregoAlgo = true;
                }
            }
            ronda++;
        } while (agregoAlgo && seleccionadas.size() < limite);

        return seleccionadas;
    }
}
