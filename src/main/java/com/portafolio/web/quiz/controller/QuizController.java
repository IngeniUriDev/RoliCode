package com.portafolio.web.quiz.controller;

import com.portafolio.web.quiz.dto.QuizDtos.BloqueLecturaDto;
import com.portafolio.web.quiz.dto.QuizDtos.CrearSugerenciaGlosarioRequest;
import com.portafolio.web.quiz.dto.QuizDtos.IntentoResumenDto;
import com.portafolio.web.quiz.dto.QuizDtos.PreguntaPublicaDto;
import com.portafolio.web.quiz.dto.QuizDtos.RegistrarIntentoRequest;
import com.portafolio.web.quiz.dto.QuizDtos.ResumenQuizDto;
import com.portafolio.web.quiz.dto.QuizDtos.SugerenciaGlosarioDto;
import com.portafolio.web.quiz.dto.QuizDtos.SyncPaqueteDto;
import com.portafolio.web.quiz.dto.QuizDtos.TerminoGlosarioDto;
import com.portafolio.web.quiz.dto.QuizDtos.ValidarRespuestaRequest;
import com.portafolio.web.quiz.dto.QuizDtos.ValidarRespuestaResponse;
import com.portafolio.web.quiz.model.CategoriaQuiz;
import com.portafolio.web.quiz.model.DificultadQuiz;
import com.portafolio.web.quiz.model.ModoQuiz;
import com.portafolio.web.quiz.service.GlosarioService;
import com.portafolio.web.quiz.service.LecturaService;
import com.portafolio.web.quiz.service.QuizService;
import com.portafolio.web.quiz.strategy.SolicitudSesion;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * API REST de RoliCodeQuiz (/api/trivia).
 * Lista para ser consumida tanto por la PWA Mobile-First como por una futura app Android nativa.
 */
@RestController
@RequestMapping("/api/trivia")
public class QuizController {

    private final QuizService quizService;
    private final GlosarioService glosarioService;
    private final LecturaService lecturaService;

    public QuizController(
            QuizService quizService,
            GlosarioService glosarioService,
            LecturaService lecturaService) {
        this.quizService = quizService;
        this.glosarioService = glosarioService;
        this.lecturaService = lecturaService;
    }

    @GetMapping("/resumen")
    public ResponseEntity<ResumenQuizDto> obtenerResumen(
            @RequestParam(required = false) String dispositivoId) {
        return ResponseEntity.ok(quizService.obtenerResumen(dispositivoId));
    }

    @GetMapping("/sesion")
    public ResponseEntity<List<PreguntaPublicaDto>> generarSesion(
            @RequestParam(defaultValue = "ESTUDIO") ModoQuiz modo,
            @RequestParam(required = false) CategoriaQuiz categoria,
            @RequestParam(required = false) DificultadQuiz dificultad,
            @RequestParam(defaultValue = "8") int cantidad,
            @RequestParam(required = false) String dispositivoId) {

        SolicitudSesion solicitud = new SolicitudSesion(modo, categoria, dificultad, cantidad, dispositivoId);
        return ResponseEntity.ok(quizService.generarSesion(solicitud));
    }

    @PostMapping("/validar")
    public ResponseEntity<ValidarRespuestaResponse> validarRespuesta(
            @Valid @RequestBody ValidarRespuestaRequest request) {
        return ResponseEntity.ok(quizService.validarRespuesta(request));
    }

    @PostMapping("/intentos")
    public ResponseEntity<IntentoResumenDto> registrarIntento(
            @Valid @RequestBody RegistrarIntentoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(quizService.registrarIntento(request));
    }

    @GetMapping("/intentos")
    public ResponseEntity<List<IntentoResumenDto>> obtenerHistorial(
            @RequestParam String dispositivoId) {
        return ResponseEntity.ok(quizService.obtenerHistorial(dispositivoId));
    }

    @GetMapping("/glosario")
    public ResponseEntity<List<TerminoGlosarioDto>> listarGlosario(
            @RequestParam(required = false) CategoriaQuiz categoria,
            @RequestParam(required = false) String q) {
        return ResponseEntity.ok(glosarioService.listarGlosario(categoria, q));
    }

    @GetMapping("/repaso-ligero")
    public ResponseEntity<List<TerminoGlosarioDto>> obtenerRepasoLigero(
            @RequestParam(required = false) List<CategoriaQuiz> categorias,
            @RequestParam(defaultValue = "6") int limite) {
        return ResponseEntity.ok(glosarioService.obtenerRepasoLigero(categorias, limite));
    }

    @GetMapping("/glosario/sugerencias")
    public ResponseEntity<List<SugerenciaGlosarioDto>> listarSugerenciasPendientes() {
        return ResponseEntity.ok(glosarioService.listarSugerenciasPendientes());
    }

    @PostMapping("/glosario/sugerencias")
    public ResponseEntity<SugerenciaGlosarioDto> crearSugerencia(
            @Valid @RequestBody CrearSugerenciaGlosarioRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(glosarioService.crearSugerencia(request));
    }

    @PatchMapping("/glosario/sugerencias/{id}/aprobar")
    public ResponseEntity<SugerenciaGlosarioDto> aprobarSugerencia(@PathVariable Long id) {
        return ResponseEntity.ok(glosarioService.aprobarSugerencia(id));
    }

    @DeleteMapping("/glosario/sugerencias/{id}")
    public ResponseEntity<Void> descartarSugerencia(@PathVariable Long id) {
        glosarioService.descartarSugerencia(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/lecturas")
    public ResponseEntity<List<BloqueLecturaDto>> listarLecturas() {
        return ResponseEntity.ok(lecturaService.listarBloques());
    }

    /**
     * Endpoint de sincronización Offline-First para la app nativa Android (RoliCodeQuizAndroid).
     * Entrega en una sola llamada todas las preguntas, el diccionario y la documentación de lectura guiada.
     */
    @GetMapping("/sync")
    public ResponseEntity<SyncPaqueteDto> sincronizarPaqueteOffline() {
        var diccionario = glosarioService.listarGlosario(null, null);
        var lecturas = lecturaService.listarBloques();
        return ResponseEntity.ok(quizService.exportarPaqueteOffline(diccionario, lecturas));
    }
}
