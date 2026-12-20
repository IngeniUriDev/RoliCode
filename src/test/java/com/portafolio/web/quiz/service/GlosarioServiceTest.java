package com.portafolio.web.quiz.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.portafolio.web.quiz.model.CategoriaQuiz;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class GlosarioServiceTest {

    private final GlosarioService glosarioService = new GlosarioService();

    @Test
    @DisplayName("Debe tener conceptos de glosario para todas las categorías del temario")
    void cubreTodasLasCategorias() {
        for (CategoriaQuiz cat : CategoriaQuiz.values()) {
            var items = glosarioService.listarGlosario(cat, null);
            assertFalse(items.isEmpty(), "Faltan conceptos en el glosario para " + cat);
        }
    }

    @Test
    @DisplayName("Debe filtrar el glosario por texto y categoría buscando términos como BCrypt")
    void filtraPorTexto() {
        var resultados = glosarioService.listarGlosario(CategoriaQuiz.SEGURIDAD, "BCrypt");
        assertEquals(1, resultados.size());
        assertEquals("G-SEC-1", resultados.getFirst().id());
    }

    @Test
    @DisplayName("Debe devolver conceptos de repaso ligero solo de las categorías solicitadas y respetar el límite")
    void repasoLigeroRespetaCategoriasYLimite() {
        var categorias = List.of(CategoriaQuiz.SQL, CategoriaQuiz.SEGURIDAD);
        var tarjetas = glosarioService.obtenerRepasoLigero(categorias, 4);

        assertEquals(4, tarjetas.size());
        assertTrue(tarjetas.stream().allMatch(t -> categorias.contains(t.categoria())));
    }
}
