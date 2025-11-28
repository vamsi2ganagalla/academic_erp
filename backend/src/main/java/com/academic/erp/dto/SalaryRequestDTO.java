package com.academic.erp.dto;

import lombok.Data;
import java.util.List;

@Data
public class SalaryRequestDTO {
    private Long loggedInEmployeeId;
    private List<Long> employeeIds;
    private Double amount;
    private String description;
    private String paymentDate;
}
