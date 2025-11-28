package com.academic.erp.config;

import org.springframework.context.annotation.Configuration;
import org.springdoc.core.annotations.RouterOperation;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;

@Configuration
@OpenAPIDefinition(
        info = @Info(
                title = "Academic ERP API",
                version = "1.0",
                description = "API documentation for Academic ERP System"
        )
)
public class OpenApiConfig {
}
