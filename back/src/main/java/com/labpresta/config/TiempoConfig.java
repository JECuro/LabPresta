package com.labpresta.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;
import java.time.ZoneId;

/**
 * Reloj de la aplicación. Las fechas de préstamo y vencimiento se calculan
 * con la zona horaria del laboratorio y no con la del servidor (UTC en Docker).
 */
@Configuration
public class TiempoConfig {

    @Bean
    public Clock clock(@Value("${labpresta.zona-horaria:America/Lima}") String zona) {
        return Clock.system(ZoneId.of(zona));
    }
}
