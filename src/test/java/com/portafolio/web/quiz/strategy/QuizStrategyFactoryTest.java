package com.portafolio.web.quiz.strategy;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.portafolio.web.quiz.model.ModoQuiz;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class QuizStrategyFactoryTest {

    @Test
    @DisplayName("Debe resolver la estrategia correspondiente a cada ModoQuiz y usar ESTUDIO por defecto si es null")
    void resuelveEstrategiasCorrectamente() {
        ModoQuizStrategy estudio = mock(ModoQuizStrategy.class);
        ModoQuizStrategy entrevista = mock(ModoQuizStrategy.class);
        when(estudio.soporta()).thenReturn(ModoQuiz.ESTUDIO);
        when(entrevista.soporta()).thenReturn(ModoQuiz.ENTREVISTA);

        QuizStrategyFactory factory = new QuizStrategyFactory(List.of(estudio, entrevista));

        assertSame(estudio, factory.obtener(ModoQuiz.ESTUDIO));
        assertSame(entrevista, factory.obtener(ModoQuiz.ENTREVISTA));
        assertSame(estudio, factory.obtener(null));
        assertThrows(IllegalArgumentException.class, () -> factory.obtener(ModoQuiz.REPASO_ERRORES));
    }
}
