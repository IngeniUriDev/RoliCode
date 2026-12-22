package com.portafolio.web.quiz.service;

import com.portafolio.web.quiz.dto.QuizDtos.BloqueLecturaDto;
import com.portafolio.web.quiz.dto.QuizDtos.CategoriaResumenDto;
import com.portafolio.web.quiz.dto.QuizDtos.IntentoResumenDto;
import com.portafolio.web.quiz.dto.QuizDtos.PreguntaPublicaDto;
import com.portafolio.web.quiz.dto.QuizDtos.PreguntaSyncDto;
import com.portafolio.web.quiz.dto.QuizDtos.RegistrarIntentoRequest;
import com.portafolio.web.quiz.dto.QuizDtos.ResumenQuizDto;
import com.portafolio.web.quiz.dto.QuizDtos.SyncPaqueteDto;
import com.portafolio.web.quiz.dto.QuizDtos.TerminoGlosarioDto;
import com.portafolio.web.quiz.dto.QuizDtos.ValidarRespuestaRequest;
import com.portafolio.web.quiz.dto.QuizDtos.ValidarRespuestaResponse;
import com.portafolio.web.quiz.model.CategoriaQuiz;
import com.portafolio.web.quiz.model.TriviaFallo;
import com.portafolio.web.quiz.model.TriviaIntento;
import com.portafolio.web.quiz.model.TriviaPregunta;
import com.portafolio.web.quiz.repository.TriviaFalloRepository;
import com.portafolio.web.quiz.repository.TriviaIntentoRepository;
import com.portafolio.web.quiz.repository.TriviaPreguntaRepository;
import com.portafolio.web.quiz.strategy.ModoQuizStrategy;
import com.portafolio.web.quiz.strategy.QuizStrategyFactory;
import com.portafolio.web.quiz.strategy.SolicitudSesion;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/**
 * Servicio principal de negocio para RoliCodeQuiz.
 * Por defecto en Spring, todo @Service es un Singleton gestionado por el contenedor IoC.
 */
@Service
public class QuizService {

    private final TriviaPreguntaRepository preguntaRepository;
    private final TriviaIntentoRepository intentoRepository;
    private final TriviaFalloRepository falloRepository;
    private final QuizStrategyFactory strategyFactory;

    public QuizService(
            TriviaPreguntaRepository preguntaRepository,
            TriviaIntentoRepository intentoRepository,
            TriviaFalloRepository falloRepository,
            QuizStrategyFactory strategyFactory) {
        this.preguntaRepository = preguntaRepository;
        this.intentoRepository = intentoRepository;
        this.falloRepository = falloRepository;
        this.strategyFactory = strategyFactory;
    }

    @Transactional(readOnly = true)
    public ResumenQuizDto obtenerResumen(String dispositivoId) {
        List<CategoriaResumenDto> categorias = Arrays.stream(CategoriaQuiz.values())
                .map(cat -> new CategoriaResumenDto(
                        cat.name(),
                        cat.getTitulo(),
                        cat.getDescripcion(),
                        preguntaRepository.countByCategoria(cat)
                ))
                .toList();

        long totalPreguntas = preguntaRepository.count();
        long fallosPendientes = (dispositivoId != null && !dispositivoId.isBlank())
                ? falloRepository.countByDispositivoIdAndDominadaFalse(dispositivoId)
                : 0L;
        long sesionesCompletadas = (dispositivoId != null && !dispositivoId.isBlank())
                ? intentoRepository.countByDispositivoId(dispositivoId)
                : 0L;

        return new ResumenQuizDto(totalPreguntas, fallosPendientes, sesionesCompletadas, categorias);
    }

    @Transactional(readOnly = true)
    public List<PreguntaPublicaDto> generarSesion(SolicitudSesion solicitud) {
        ModoQuizStrategy estrategia = strategyFactory.obtener(solicitud.modo());
        return estrategia.seleccionarPreguntas(solicitud)
                .stream()
                .map(PreguntaPublicaDto::desdeEntidad)
                .toList();
    }

    @Transactional
    public ValidarRespuestaResponse validarRespuesta(ValidarRespuestaRequest request) {
        TriviaPregunta pregunta = preguntaRepository.findById(request.preguntaId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Pregunta no encontrada con id: " + request.preguntaId()));

        boolean correcta = pregunta.esRespuestaCorrecta(request.indiceSeleccionado());
        String dispositivoId = request.dispositivoId().trim();

        var falloOpt = falloRepository.findByDispositivoIdAndPreguntaId(dispositivoId, pregunta.getId());
        if (correcta) {
            falloOpt.ifPresent(fallo -> {
                fallo.marcarDominada();
                falloRepository.save(fallo);
            });
        } else {
            TriviaFallo fallo = falloOpt.map(existente -> {
                existente.registrarFallo();
                return existente;
            }).orElseGet(() -> new TriviaFallo(dispositivoId, pregunta));
            falloRepository.save(fallo);
        }

        long pendientes = falloRepository.countByDispositivoIdAndDominadaFalse(dispositivoId);
        return new ValidarRespuestaResponse(
                correcta,
                pregunta.getIndiceCorrecto(),
                pregunta.getExplicacion(),
                pregunta.getTipEntrevista(),
                pendientes
        );
    }

    @Transactional
    public IntentoResumenDto registrarIntento(RegistrarIntentoRequest request) {
        if (request.aciertos() > request.totalPreguntas()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Los aciertos no pueden superar el total de preguntas");
        }
        TriviaIntento intento = new TriviaIntento(
                request.dispositivoId().trim(),
                request.modo(),
                request.categoriaFiltro(),
                request.totalPreguntas(),
                request.aciertos(),
                request.tiempoSegundos()
        );
        TriviaIntento guardado = intentoRepository.save(intento);
        return IntentoResumenDto.desdeEntidad(guardado);
    }

    @Transactional(readOnly = true)
    public List<IntentoResumenDto> obtenerHistorial(String dispositivoId) {
        if (dispositivoId == null || dispositivoId.isBlank()) {
            return List.of();
        }
        return intentoRepository.findTop15ByDispositivoIdOrderByFechaCreacionDesc(dispositivoId.trim())
                .stream()
                .map(IntentoResumenDto::desdeEntidad)
                .toList();
    }

    @Transactional(readOnly = true)
    public SyncPaqueteDto exportarPaqueteOffline(
            List<TerminoGlosarioDto> diccionario,
            List<BloqueLecturaDto> bloquesLectura) {
        List<PreguntaSyncDto> preguntas = preguntaRepository.findAll()
                .stream()
                .sorted(Comparator.comparing(TriviaPregunta::getCodigo))
                .map(PreguntaSyncDto::desdeEntidad)
                .toList();
        return new SyncPaqueteDto(
                LocalDateTime.now(),
                preguntas.size(),
                diccionario.size(),
                bloquesLectura.size(),
                preguntas,
                diccionario,
                bloquesLectura
        );
    }
}
