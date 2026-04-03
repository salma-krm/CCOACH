package com.guidegym;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class GuideGymApplication {

    public static void main(String[] args) {
        SpringApplication.run(GuideGymApplication.class, args);
    }
}
