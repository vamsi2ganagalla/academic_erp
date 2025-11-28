package com.academic.erp.dto;

import lombok.Data;

@Data
public class UpdateSalaryRequestDTO {
    private Long recordId;
    private Long employeeId;
    private Long loggedInEmployeeId;
    private Double amount;
    private String description;
    private String paymentDate;
}

