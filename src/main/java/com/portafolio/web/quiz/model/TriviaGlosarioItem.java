package com.portafolio.web.quiz.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

/**
 * Almacena términos sugeridos por el usuario para el Diccionario / Glosario técnico.
 * Nacen con aprobado=false (pendientes) y, al aceptarse, se integran al glosario y repaso ligero.
 */
@Entity
@Table(
    name = "trivia_glosario_sugerencia",
    indexes = {
        @Index(name = "idx_trivia_glosario_aprobado", columnList = "aprobado")
    }
)
public class TriviaGlosarioItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private CategoriaQuiz categoria;

    @Column(nullable = false, length = 120)
    private String termino;

    @Column(name = "resumen_sencillo", nullable = false, length = 1000)
    private String resumenSencillo;

    @Column(length = 600)
    private String analogia;

    @Column(name = "ejemplo_codigo", length = 1000)
    private String ejemploCodigo;

    @Column(name = "frase_entrevista", length = 600)
    private String fraseEntrevista;

    @Column(nullable = false)
    private boolean aprobado;

    @Column(name = "fecha_creacion", nullable = false)
    private LocalDateTime fechaCreacion;

    protected TriviaGlosarioItem() {
    }

    public TriviaGlosarioItem(
            CategoriaQuiz categoria,
            String termino,
            String resumenSencillo,
            String analogia,
            String ejemploCodigo,
            String fraseEntrevista) {
        this.categoria = categoria;
        this.termino = termino;
        this.resumenSencillo = resumenSencillo;
        this.analogia = analogia;
        this.ejemploCodigo = ejemploCodigo;
        this.fraseEntrevista = fraseEntrevista;
        this.aprobado = false;
    }

    @PrePersist
    void onCreate() {
        if (this.fechaCreacion == null) {
            this.fechaCreacion = LocalDateTime.now();
        }
    }

    public void aprobar() {
        this.aprobado = true;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public CategoriaQuiz getCategoria() { return categoria; }
    public String getTermino() { return termino; }
    public String getResumenSencillo() { return resumenSencillo; }
    public String getAnalogia() { return analogia; }
    public String getEjemploCodigo() { return ejemploCodigo; }
    public String getFraseEntrevista() { return fraseEntrevista; }
    public boolean isAprobado() { return aprobado; }
    public LocalDateTime getFechaCreacion() { return fechaCreacion; }
}
