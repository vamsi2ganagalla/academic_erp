package com.academic.erp.dto;

import lombok.Data;

@Data
public class DeleteSalaryRequestDTO {
    private Long recordId;
    private Long loggedInEmployeeId;
}

