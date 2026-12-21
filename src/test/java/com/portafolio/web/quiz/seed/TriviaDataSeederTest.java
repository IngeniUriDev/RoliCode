package com.portafolio.web.quiz.seed;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;

import com.portafolio.web.quiz.model.TriviaPregunta;
import com.portafolio.web.quiz.repository.TriviaPreguntaRepository;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;

class TriviaDataSeederTest {

    private final TriviaDataSeeder seeder =
            new TriviaDataSeeder(mock(TriviaPreguntaRepository.class), mock(JdbcTemplate.class));

    @Test
    @DisplayName("Debe tener 80 códigos únicos, distribución equilibrada A/B/C/D y sin sesgo de longitud en la respuesta correcta")
    void verificaCalidadYBalanceoDelBancoDePreguntas() {
        List<TriviaPregunta> preguntas = seeder.bancoInicial();
        assertEquals(80, preguntas.size());

        Set<String> codigos = new HashSet<>();
        int[] conteoIndices = new int[4];
        int correctaEsLaMasLarga = 0;

        for (TriviaPregunta p : preguntas) {
            assertTrue(codigos.add(p.getCodigo()), "Código duplicado: " + p.getCodigo());
            int idx = p.getIndiceCorrecto();
            conteoIndices[idx]++;

            List<String> opciones = p.getOpciones();
            int lenCorrecta = opciones.get(idx).length();
            int maxDistractor = 0;
            for (int i = 0; i < opciones.size(); i++) {
                if (i != idx) {
                    maxDistractor = Math.max(maxDistractor, opciones.get(i).length());
                }
            }
            if (lenCorrecta > maxDistractor) {
                correctaEsLaMasLarga++;
            }
        }

        // Cada letra (A=0, B=1, C=2, D=3) debe estar equilibrada (20 cada una en 80 preguntas)
        for (int i = 0; i < 4; i++) {
            assertEquals(20, conteoIndices[i], "Distribución desbalanceada en índice " + i);
        }

        // La respuesta correcta NO debe ser la más larga en más del 35% de las preguntas
        assertTrue(
                correctaEsLaMasLarga <= 28,
                "Demasiadas preguntas donde la correcta es la más larga: " + correctaEsLaMasLarga + "/80"
        );
    }
}
