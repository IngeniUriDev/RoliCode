package com.portafolio.web.quiz.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.LocalDateTime;

/**
 * Rastrea preguntas falladas por dispositivo para alimentar el Modo Repaso de Errores.
 * Demuestra relación @ManyToOne con FetchType.LAZY (buena práctica en JPA para evitar cargas innecesarias).
 */
@Entity
@Table(
    name = "trivia_respuesta_fallo",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_trivia_fallo_dispositivo_pregunta",
            columnNames = {"dispositivo_id", "pregunta_id"}
        )
    }
)
public class TriviaFallo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "dispositivo_id", nullable = false, length = 80)
    private String dispositivoId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "pregunta_id", nullable = false)
    private TriviaPregunta pregunta;

    @Column(name = "veces_fallada", nullable = false)
    private Integer vecesFallada;

    @Column(nullable = false)
    private Boolean dominada;

    @Column(name = "ultimo_intento", nullable = false)
    private LocalDateTime ultimoIntento;

    protected TriviaFallo() {
    }

    public TriviaFallo(String dispositivoId, TriviaPregunta pregunta) {
        this.dispositivoId = dispositivoId;
        this.pregunta = pregunta;
        this.vecesFallada = 1;
        this.dominada = false;
    }

    @PrePersist
    @PreUpdate
    void actualizarMarcaTiempo() {
        this.ultimoIntento = LocalDateTime.now();
    }

    public void registrarFallo() {
        this.vecesFallada = (this.vecesFallada == null ? 0 : this.vecesFallada) + 1;
        this.dominada = false;
    }

    public void marcarDominada() {
        this.dominada = true;
    }

    public Long getId() { return id; }
    public String getDispositivoId() { return dispositivoId; }
    public TriviaPregunta getPregunta() { return pregunta; }
    public Integer getVecesFallada() { return vecesFallada; }
    public Boolean getDominada() { return dominada; }
    public LocalDateTime getUltimoIntento() { return ultimoIntento; }
}
