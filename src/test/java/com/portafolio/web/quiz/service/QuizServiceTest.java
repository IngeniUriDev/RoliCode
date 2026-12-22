package com.portafolio.web.quiz.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.portafolio.web.quiz.dto.QuizDtos.RegistrarIntentoRequest;
import com.portafolio.web.quiz.dto.QuizDtos.ValidarRespuestaRequest;
import com.portafolio.web.quiz.dto.QuizDtos.ValidarRespuestaResponse;
import com.portafolio.web.quiz.model.CategoriaQuiz;
import com.portafolio.web.quiz.model.DificultadQuiz;
import com.portafolio.web.quiz.model.ModoQuiz;
import com.portafolio.web.quiz.model.TriviaFallo;
import com.portafolio.web.quiz.model.TriviaIntento;
import com.portafolio.web.quiz.model.TriviaPregunta;
import com.portafolio.web.quiz.repository.TriviaFalloRepository;
import com.portafolio.web.quiz.repository.TriviaIntentoRepository;
import com.portafolio.web.quiz.repository.TriviaPreguntaRepository;
import com.portafolio.web.quiz.strategy.ModoQuizStrategy;
import com.portafolio.web.quiz.strategy.QuizStrategyFactory;
import com.portafolio.web.quiz.strategy.SolicitudSesion;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

/**
 * Pruebas unitarias puras con JUnit 5 + Mockito (sin levantar Spring ni base de datos).
 * Demuestra: @ExtendWith(MockitoExtension.class), @Mock, @InjectMocks, when(), verify() y ArgumentCaptor.
 */
@ExtendWith(MockitoExtension.class)
class QuizServiceTest {

    @Mock
    private TriviaPreguntaRepository preguntaRepository;

    @Mock
    private TriviaIntentoRepository intentoRepository;

    @Mock
    private TriviaFalloRepository falloRepository;

    @Mock
    private QuizStrategyFactory strategyFactory;

    @Mock
    private ModoQuizStrategy estrategiaMock;

    @InjectMocks
    private QuizService quizService;

    private TriviaPregunta crearPreguntaEjemplo() {
        TriviaPregunta pregunta = TriviaPregunta.builder()
                .codigo("POO-TEST")
                .categoria(CategoriaQuiz.POO)
                .dificultad(DificultadQuiz.JUNIOR)
                .enunciado("¿Qué es el polimorfismo?")
                .opciones("Opción A", "Opción B correcta", "Opción C", "Opción D")
                .indiceCorrecto(1)
                .explicacion("Explicación técnica de prueba")
                .tipEntrevista("Tip de entrevista de prueba")
                .build();
        pregunta.setId(10L);
        return pregunta;
    }

    @Test
    @DisplayName("Debe registrar un fallo en BD cuando la respuesta seleccionada es incorrecta")
    void validarRespuestaIncorrectaRegistraFallo() {
        // Arrange (Preparar)
        TriviaPregunta pregunta = crearPreguntaEjemplo();
        when(preguntaRepository.findById(10L)).thenReturn(Optional.of(pregunta));
        when(falloRepository.findByDispositivoIdAndPreguntaId("dev-1", 10L)).thenReturn(Optional.empty());
        when(falloRepository.countByDispositivoIdAndDominadaFalse("dev-1")).thenReturn(1L);

        // Act (Actuar)
        ValidarRespuestaResponse respuesta = quizService.validarRespuesta(
                new ValidarRespuestaRequest(10L, 0, "dev-1"));

        // Assert (Verificar)
        assertFalse(respuesta.correcta());
        assertEquals(1, respuesta.indiceCorrecto());
        assertEquals(1L, respuesta.fallosPendientes());

        ArgumentCaptor<TriviaFallo> captor = ArgumentCaptor.forClass(TriviaFallo.class);
        verify(falloRepository).save(captor.capture());
        assertEquals("dev-1", captor.getValue().getDispositivoId());
        assertFalse(captor.getValue().getDominada());
        assertEquals(1, captor.getValue().getVecesFallada());
    }

    @Test
    @DisplayName("Debe marcar el fallo como dominado cuando el usuario acierta una pregunta previamente fallada")
    void validarRespuestaCorrectaMarcaFalloComoDominado() {
        // Arrange
        TriviaPregunta pregunta = crearPreguntaEjemplo();
        TriviaFallo falloPrevio = new TriviaFallo("dev-1", pregunta);
        when(preguntaRepository.findById(10L)).thenReturn(Optional.of(pregunta));
        when(falloRepository.findByDispositivoIdAndPreguntaId("dev-1", 10L)).thenReturn(Optional.of(falloPrevio));
        when(falloRepository.countByDispositivoIdAndDominadaFalse("dev-1")).thenReturn(0L);

        // Act
        ValidarRespuestaResponse respuesta = quizService.validarRespuesta(
                new ValidarRespuestaRequest(10L, 1, "dev-1"));

        // Assert
        assertTrue(respuesta.correcta());
        assertTrue(falloPrevio.getDominada());
        assertEquals(0L, respuesta.fallosPendientes());
        verify(falloRepository).save(falloPrevio);
    }

    @Test
    @DisplayName("Debe delegar la generación de sesión a la estrategia devuelta por el Factory")
    void generarSesionUsaStrategyFactory() {
        // Arrange
        SolicitudSesion solicitud = new SolicitudSesion(ModoQuiz.ENTREVISTA, null, null, 5, "dev-1");
        TriviaPregunta pregunta = crearPreguntaEjemplo();
        when(strategyFactory.obtener(ModoQuiz.ENTREVISTA)).thenReturn(estrategiaMock);
        when(estrategiaMock.seleccionarPreguntas(solicitud)).thenReturn(List.of(pregunta));

        // Act
        var resultado = quizService.generarSesion(solicitud);

        // Assert
        assertEquals(1, resultado.size());
        assertEquals("POO-TEST", resultado.getFirst().codigo());
        verify(strategyFactory).obtener(ModoQuiz.ENTREVISTA);
        verify(estrategiaMock).seleccionarPreguntas(solicitud);
    }

    @Test
    @DisplayName("Debe rechazar con 400 Bad Request un intento con más aciertos que preguntas")
    void registrarIntentoInvalidoLanzaExcepcion() {
        RegistrarIntentoRequest invalido = new RegistrarIntentoRequest(
                "dev-1", ModoQuiz.ESTUDIO, CategoriaQuiz.POO, 5, 6, 45);

        assertThrows(ResponseStatusException.class, () -> quizService.registrarIntento(invalido));
        verify(intentoRepository, never()).save(any(TriviaIntento.class));
    }

    @Test
    @DisplayName("Debe exportar paquete offline ordenado por código para sincronización Android")
    void exportarPaqueteOfflineDevuelvePreguntasYDiccionario() {
        TriviaPregunta pregunta = crearPreguntaEjemplo();
        when(preguntaRepository.findAll()).thenReturn(List.of(pregunta));

        var paquete = quizService.exportarPaqueteOffline(List.of(), List.of());

        assertEquals(1, paquete.totalPreguntas());
        assertEquals(0, paquete.totalDiccionario());
        assertEquals(0, paquete.totalBloquesLectura());
        assertEquals("POO-TEST", paquete.preguntas().getFirst().codigo());
        assertEquals(1, paquete.preguntas().getFirst().indiceCorrecto());
    }
}
