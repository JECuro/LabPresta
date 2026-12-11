package com.labpresta;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class LabPrestaApplication {

    public static void main(String[] args) {
        SpringApplication.run(LabPrestaApplication.class, args);
    }
}
