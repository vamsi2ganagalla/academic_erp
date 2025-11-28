package com.academic.erp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoginResponseDTO {
    private String status;
    private String message;
    private Long employeeId;
    private String employeeName;
    private String email;
}

