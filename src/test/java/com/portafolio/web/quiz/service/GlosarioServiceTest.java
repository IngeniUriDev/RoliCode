package com.portafolio.web.quiz.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.portafolio.web.quiz.dto.QuizDtos.CrearSugerenciaGlosarioRequest;
import com.portafolio.web.quiz.model.CategoriaQuiz;
import com.portafolio.web.quiz.model.TriviaGlosarioItem;
import com.portafolio.web.quiz.repository.TriviaGlosarioRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class GlosarioServiceTest {

    @Mock
    private TriviaGlosarioRepository glosarioRepository;

    @InjectMocks
    private GlosarioService glosarioService;

    @Test
    @DisplayName("Debe tener conceptos de glosario para todas las categorías del temario")
    void cubreTodasLasCategorias() {
        when(glosarioRepository.findByAprobadoTrueOrderByFechaCreacionDesc()).thenReturn(List.of());
        for (CategoriaQuiz cat : CategoriaQuiz.values()) {
            var items = glosarioService.listarGlosario(cat, null);
            assertFalse(items.isEmpty(), "Faltan conceptos en el glosario para " + cat);
        }
    }

    @Test
    @DisplayName("Debe filtrar el glosario por texto y categoría buscando términos como BCrypt")
    void filtraPorTexto() {
        when(glosarioRepository.findByAprobadoTrueOrderByFechaCreacionDesc()).thenReturn(List.of());
        var resultados = glosarioService.listarGlosario(CategoriaQuiz.SEGURIDAD, "BCrypt");
        assertEquals(1, resultados.size());
        assertEquals("G-SEC-1", resultados.getFirst().id());
    }

    @Test
    @DisplayName("Debe devolver conceptos de repaso ligero solo de las categorías solicitadas y respetar el límite")
    void repasoLigeroRespetaCategoriasYLimite() {
        when(glosarioRepository.findByAprobadoTrueOrderByFechaCreacionDesc()).thenReturn(List.of());
        var categorias = List.of(CategoriaQuiz.SQL, CategoriaQuiz.SEGURIDAD);
        var tarjetas = glosarioService.obtenerRepasoLigero(categorias, 4);

        assertEquals(4, tarjetas.size());
        assertTrue(tarjetas.stream().allMatch(t -> categorias.contains(t.categoria())));
    }

    @Test
    @DisplayName("Debe crear sugerencia pendiente y aprobarla para incluirla en el diccionario")
    void creaYApruebaSugerencia() {
        TriviaGlosarioItem item = new TriviaGlosarioItem(
                CategoriaQuiz.SPRING_BOOT, "Actuator", "Endpoints de salud y métricas", "Tablero del coche", null, null);
        item.setId(7L);

        when(glosarioRepository.save(any(TriviaGlosarioItem.class))).thenReturn(item);
        when(glosarioRepository.findById(7L)).thenReturn(Optional.of(item));

        var creada = glosarioService.crearSugerencia(new CrearSugerenciaGlosarioRequest(
                CategoriaQuiz.SPRING_BOOT, "Actuator", "Endpoints de salud y métricas", "Tablero del coche", null, null));
        assertFalse(creada.aprobado());

        var aprobada = glosarioService.aprobarSugerencia(7L);
        assertTrue(aprobada.aprobado());
        verify(glosarioRepository).findById(7L);
    }
}
