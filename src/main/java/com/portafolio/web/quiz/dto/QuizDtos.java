package com.portafolio.web.quiz.dto;

import com.portafolio.web.quiz.model.CategoriaQuiz;
import com.portafolio.web.quiz.model.DificultadQuiz;
import com.portafolio.web.quiz.model.ModoQuiz;
import com.portafolio.web.quiz.model.TriviaGlosarioItem;
import com.portafolio.web.quiz.model.TriviaIntento;
import com.portafolio.web.quiz.model.TriviaPregunta;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Agrupa los DTOs inmutables (Java records) del módulo RoliCodeQuiz.
 * Usar DTOs evita exponer directamente entidades JPA (como indiceCorrecto) hacia el frontend.
 */
public final class QuizDtos {

    private QuizDtos() {
    }

    public record CategoriaResumenDto(
            String clave,
            String titulo,
            String descripcion,
            long totalPreguntas) {
    }

    public record ResumenQuizDto(
            long totalPreguntas,
            long fallosPendientes,
            long sesionesCompletadas,
            List<CategoriaResumenDto> categorias) {
    }

    public record PreguntaPublicaDto(
            Long id,
            String codigo,
            CategoriaQuiz categoria,
            String categoriaTitulo,
            DificultadQuiz dificultad,
            String enunciado,
            String codigoEjemplo,
            List<String> opciones) {

        public static PreguntaPublicaDto desdeEntidad(TriviaPregunta p) {
            return new PreguntaPublicaDto(
                    p.getId(),
                    p.getCodigo(),
                    p.getCategoria(),
                    p.getCategoria().getTitulo(),
                    p.getDificultad(),
                    p.getEnunciado(),
                    p.getCodigoEjemplo(),
                    p.getOpciones()
            );
        }
    }

    public record ValidarRespuestaRequest(
            @NotNull(message = "preguntaId es obligatorio") Long preguntaId,
            @NotNull(message = "indiceSeleccionado es obligatorio")
            @Min(value = 0, message = "El índice mínimo es 0")
            @Max(value = 3, message = "El índice máximo es 3") Integer indiceSeleccionado,
            @NotBlank(message = "dispositivoId es obligatorio") String dispositivoId) {
    }

    public record ValidarRespuestaResponse(
            boolean correcta,
            int indiceCorrecto,
            String explicacion,
            String tipEntrevista,
            long fallosPendientes) {
    }

    public record RegistrarIntentoRequest(
            @NotBlank(message = "dispositivoId es obligatorio") String dispositivoId,
            @NotNull(message = "modo es obligatorio") ModoQuiz modo,
            CategoriaQuiz categoriaFiltro,
            @Min(value = 1, message = "totalPreguntas debe ser al menos 1") int totalPreguntas,
            @Min(value = 0, message = "aciertos no puede ser negativo") int aciertos,
            @Min(value = 0, message = "tiempoSegundos no puede ser negativo") int tiempoSegundos) {
    }

    public record IntentoResumenDto(
            Long id,
            ModoQuiz modo,
            CategoriaQuiz categoriaFiltro,
            int totalPreguntas,
            int aciertos,
            int porcentaje,
            int tiempoSegundos,
            LocalDateTime fechaCreacion) {

        public static IntentoResumenDto desdeEntidad(TriviaIntento i) {
            return new IntentoResumenDto(
                    i.getId(),
                    i.getModo(),
                    i.getCategoriaFiltro(),
                    i.getTotalPreguntas(),
                    i.getAciertos(),
                    i.getPorcentajeAcierto(),
                    i.getTiempoSegundos(),
                    i.getFechaCreacion()
            );
        }
    }

    public record TerminoGlosarioDto(
            String id,
            CategoriaQuiz categoria,
            String categoriaTitulo,
            String termino,
            String resumenSencillo,
            String analogia,
            String ejemploCodigo,
            String fraseEntrevista) {
    }

    public record CrearSugerenciaGlosarioRequest(
            @NotNull(message = "La categoría es obligatoria") CategoriaQuiz categoria,
            @NotBlank(message = "El término es obligatorio")
            @Size(max = 120, message = "El término no debe superar 120 caracteres") String termino,
            @NotBlank(message = "La explicación sencilla es obligatoria")
            @Size(max = 1000, message = "La explicación no debe superar 1000 caracteres") String resumenSencillo,
            @Size(max = 600) String analogia,
            @Size(max = 1000) String ejemploCodigo,
            @Size(max = 600) String fraseEntrevista) {
    }

    public record SugerenciaGlosarioDto(
            Long id,
            CategoriaQuiz categoria,
            String categoriaTitulo,
            String termino,
            String resumenSencillo,
            String analogia,
            String ejemploCodigo,
            String fraseEntrevista,
            boolean aprobado,
            LocalDateTime fechaCreacion) {

        public static SugerenciaGlosarioDto desdeEntidad(TriviaGlosarioItem item) {
            return new SugerenciaGlosarioDto(
                    item.getId(),
                    item.getCategoria(),
                    item.getCategoria().getTitulo(),
                    item.getTermino(),
                    item.getResumenSencillo(),
                    item.getAnalogia(),
                    item.getEjemploCodigo(),
                    item.getFraseEntrevista(),
                    item.isAprobado(),
                    item.getFechaCreacion()
            );
        }
    }

    public record PreguntaSyncDto(
            String codigo,
            CategoriaQuiz categoria,
            String categoriaTitulo,
            String categoriaDescripcion,
            DificultadQuiz dificultad,
            String enunciado,
            String codigoEjemplo,
            List<String> opciones,
            int indiceCorrecto,
            String explicacion,
            String tipEntrevista) {

        public static PreguntaSyncDto desdeEntidad(TriviaPregunta p) {
            return new PreguntaSyncDto(
                    p.getCodigo(),
                    p.getCategoria(),
                    p.getCategoria().getTitulo(),
                    p.getCategoria().getDescripcion(),
                    p.getDificultad(),
                    p.getEnunciado(),
                    p.getCodigoEjemplo(),
                    p.getOpciones(),
                    p.getIndiceCorrecto(),
                    p.getExplicacion(),
                    p.getTipEntrevista()
            );
        }
    }

    public record PreguntaBloqueDto(
            String enunciado,
            List<String> opciones,
            int indiceCorrecto,
            String retroalimentacion) {
    }

    public record BloqueLecturaDto(
            String id,
            String moduloId,
            String moduloTitulo,
            String categoria,
            int orden,
            String tituloBloque,
            String contenido,
            String paraQueSirve,
            String noConfundirCon,
            String ejemploCodigo,
            PreguntaBloqueDto preguntaPrincipal,
            PreguntaBloqueDto preguntaAlterna) {
    }

    public record SyncPaqueteDto(
            LocalDateTime generadoEn,
            int totalPreguntas,
            int totalDiccionario,
            int totalBloquesLectura,
            List<PreguntaSyncDto> preguntas,
            List<TerminoGlosarioDto> diccionario,
            List<BloqueLecturaDto> bloquesLectura) {
    }
}
