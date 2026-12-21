package com.portafolio.web.quiz.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.util.List;

/**
 * Entidad JPA que representa una pregunta técnica de entrevista en la tabla "trivia_pregunta".
 * Implementa el Patrón Creacional BUILDER para construir instancias legibles sin constructores telescópicos.
 */
@Entity
@Table(
    name = "trivia_pregunta",
    indexes = {
        @Index(name = "idx_trivia_pregunta_categoria", columnList = "categoria"),
        @Index(name = "idx_trivia_pregunta_dificultad", columnList = "dificultad")
    }
)
public class TriviaPregunta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 32)
    private String codigo;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private CategoriaQuiz categoria;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private DificultadQuiz dificultad;

    @Column(nullable = false, length = 1000)
    private String enunciado;

    @Column(name = "codigo_ejemplo", length = 2000)
    private String codigoEjemplo;

    @Column(name = "opcion_a", nullable = false, length = 500)
    private String opcionA;

    @Column(name = "opcion_b", nullable = false, length = 500)
    private String opcionB;

    @Column(name = "opcion_c", nullable = false, length = 500)
    private String opcionC;

    @Column(name = "opcion_d", nullable = false, length = 500)
    private String opcionD;

    @Column(name = "indice_correcto", nullable = false)
    private Integer indiceCorrecto;

    @Column(nullable = false, length = 2000)
    private String explicacion;

    @Column(name = "tip_entrevista", nullable = false, length = 1000)
    private String tipEntrevista;

    // Constructor sin argumentos requerido por JPA / Hibernate
    protected TriviaPregunta() {
    }

    private TriviaPregunta(Builder builder) {
        this.codigo = builder.codigo;
        this.categoria = builder.categoria;
        this.dificultad = builder.dificultad;
        this.enunciado = builder.enunciado;
        this.codigoEjemplo = builder.codigoEjemplo;
        this.opcionA = builder.opcionA;
        this.opcionB = builder.opcionB;
        this.opcionC = builder.opcionC;
        this.opcionD = builder.opcionD;
        this.indiceCorrecto = builder.indiceCorrecto;
        this.explicacion = builder.explicacion;
        this.tipEntrevista = builder.tipEntrevista;
    }

    public static Builder builder() {
        return new Builder();
    }

    public List<String> getOpciones() {
        return List.of(opcionA, opcionB, opcionC, opcionD);
    }

    public boolean esRespuestaCorrecta(int indiceSeleccionado) {
        return indiceCorrecto != null && indiceCorrecto == indiceSeleccionado;
    }

    /**
     * Actualiza el contenido editable conservando id y código (para sincronización idempotente en Supabase/H2
     * sin romper referencias de clave foránea en trivia_respuesta_fallo).
     */
    public void actualizarContenidoDesde(TriviaPregunta origen) {
        this.categoria = origen.categoria;
        this.dificultad = origen.dificultad;
        this.enunciado = origen.enunciado;
        this.codigoEjemplo = origen.codigoEjemplo;
        this.opcionA = origen.opcionA;
        this.opcionB = origen.opcionB;
        this.opcionC = origen.opcionC;
        this.opcionD = origen.opcionD;
        this.indiceCorrecto = origen.indiceCorrecto;
        this.explicacion = origen.explicacion;
        this.tipEntrevista = origen.tipEntrevista;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCodigo() { return codigo; }
    public CategoriaQuiz getCategoria() { return categoria; }
    public DificultadQuiz getDificultad() { return dificultad; }
    public String getEnunciado() { return enunciado; }
    public String getCodigoEjemplo() { return codigoEjemplo; }
    public String getOpcionA() { return opcionA; }
    public String getOpcionB() { return opcionB; }
    public String getOpcionC() { return opcionC; }
    public String getOpcionD() { return opcionD; }
    public Integer getIndiceCorrecto() { return indiceCorrecto; }
    public String getExplicacion() { return explicacion; }
    public String getTipEntrevista() { return tipEntrevista; }

    /**
     * Patrón Creacional: Builder.
     * Evita errores al pasar muchos parámetros String en un constructor largo.
     */
    public static final class Builder {
        private String codigo;
        private CategoriaQuiz categoria;
        private DificultadQuiz dificultad;
        private String enunciado;
        private String codigoEjemplo;
        private String opcionA;
        private String opcionB;
        private String opcionC;
        private String opcionD;
        private Integer indiceCorrecto;
        private String explicacion;
        private String tipEntrevista;

        public Builder codigo(String codigo) { this.codigo = codigo; return this; }
        public Builder categoria(CategoriaQuiz categoria) { this.categoria = categoria; return this; }
        public Builder dificultad(DificultadQuiz dificultad) { this.dificultad = dificultad; return this; }
        public Builder enunciado(String enunciado) { this.enunciado = enunciado; return this; }
        public Builder codigoEjemplo(String codigoEjemplo) { this.codigoEjemplo = codigoEjemplo; return this; }
        public Builder opciones(String a, String b, String c, String d) {
            this.opcionA = a;
            this.opcionB = b;
            this.opcionC = c;
            this.opcionD = d;
            return this;
        }
        public Builder indiceCorrecto(int indiceCorrecto) { this.indiceCorrecto = indiceCorrecto; return this; }
        public Builder explicacion(String explicacion) { this.explicacion = explicacion; return this; }
        public Builder tipEntrevista(String tipEntrevista) { this.tipEntrevista = tipEntrevista; return this; }

        public TriviaPregunta build() {
            if (indiceCorrecto == null || indiceCorrecto < 0 || indiceCorrecto > 3) {
                throw new IllegalStateException("indiceCorrecto debe estar entre 0 y 3 para la pregunta " + codigo);
            }
            return new TriviaPregunta(this);
        }
    }
}
