package com.portafolio.web.quiz.strategy;

import com.portafolio.web.quiz.model.CategoriaQuiz;
import com.portafolio.web.quiz.model.DificultadQuiz;
import com.portafolio.web.quiz.model.ModoQuiz;

public record SolicitudSesion(
        ModoQuiz modo,
        CategoriaQuiz categoria,
        DificultadQuiz dificultad,
        int cantidad,
        String dispositivoId) {

    public int cantidadNormalizada() {
        return Math.max(1, Math.min(cantidad, 30));
    }
}
