package com.academic.erp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class SalaryHistoryDTO {

    private Long transactionId;
    private String employeeName;
    private String departmentName;
    private Double amount;
    private LocalDate paymentDate;
    private String description;
}
