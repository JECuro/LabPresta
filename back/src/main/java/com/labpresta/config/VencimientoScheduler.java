package com.labpresta.config;

import com.labpresta.service.PrestamoService;

import lombok.RequiredArgsConstructor;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * RN08: además de revisarse en cada consulta, los vencimientos se actualizan
 * al iniciar la aplicación y todos los días a las 00:05 (hora de Lima).
 */
@Component
@RequiredArgsConstructor
public class VencimientoScheduler {

    private final PrestamoService prestamoService;

    @EventListener(ApplicationReadyEvent.class)
    public void alIniciar() {
        prestamoService.actualizarVencidos();
    }

    @Scheduled(cron = "0 5 0 * * *", zone = "${labpresta.zona-horaria:America/Lima}")
    public void diario() {
        prestamoService.actualizarVencidos();
    }
}
