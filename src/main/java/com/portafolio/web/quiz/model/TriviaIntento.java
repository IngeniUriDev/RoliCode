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
 * Registra el historial de sesiones completadas por cada dispositivo/usuario.
 */
@Entity
@Table(
    name = "trivia_intento",
    indexes = {
        @Index(name = "idx_trivia_intento_dispositivo", columnList = "dispositivo_id")
    }
)
public class TriviaIntento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "dispositivo_id", nullable = false, length = 80)
    private String dispositivoId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private ModoQuiz modo;

    @Enumerated(EnumType.STRING)
    @Column(name = "categoria_filtro", length = 32)
    private CategoriaQuiz categoriaFiltro;

    @Column(name = "total_preguntas", nullable = false)
    private Integer totalPreguntas;

    @Column(nullable = false)
    private Integer aciertos;

    @Column(name = "tiempo_segundos", nullable = false)
    private Integer tiempoSegundos;

    @Column(name = "fecha_creacion", nullable = false)
    private LocalDateTime fechaCreacion;

    protected TriviaIntento() {
    }

    public TriviaIntento(
            String dispositivoId,
            ModoQuiz modo,
            CategoriaQuiz categoriaFiltro,
            int totalPreguntas,
            int aciertos,
            int tiempoSegundos) {
        this.dispositivoId = dispositivoId;
        this.modo = modo;
        this.categoriaFiltro = categoriaFiltro;
        this.totalPreguntas = totalPreguntas;
        this.aciertos = aciertos;
        this.tiempoSegundos = tiempoSegundos;
    }

    @PrePersist
    void onCreate() {
        if (this.fechaCreacion == null) {
            this.fechaCreacion = LocalDateTime.now();
        }
    }

    public int getPorcentajeAcierto() {
        if (totalPreguntas == null || totalPreguntas == 0) {
            return 0;
        }
        return (int) Math.round((aciertos * 100.0) / totalPreguntas);
    }

    public Long getId() { return id; }
    public String getDispositivoId() { return dispositivoId; }
    public ModoQuiz getModo() { return modo; }
    public CategoriaQuiz getCategoriaFiltro() { return categoriaFiltro; }
    public Integer getTotalPreguntas() { return totalPreguntas; }
    public Integer getAciertos() { return aciertos; }
    public Integer getTiempoSegundos() { return tiempoSegundos; }
    public LocalDateTime getFechaCreacion() { return fechaCreacion; }
}
