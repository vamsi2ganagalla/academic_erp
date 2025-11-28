package com.academic.erp.controller;

import com.academic.erp.dto.ApiResponseDTO;
import com.academic.erp.dto.SalaryRequestDTO;
import com.academic.erp.dto.SalaryHistoryDTO;
import com.academic.erp.service.SalaryService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/salary")
public class SalaryController {

    private final SalaryService salaryService;

    public SalaryController(SalaryService salaryService) {
        this.salaryService = salaryService;
    }

    @PostMapping("/disburse")
    public ApiResponseDTO disburseSalary(@RequestBody SalaryRequestDTO request) {
        if (request.getLoggedInEmployeeId() == null) {
            return new ApiResponseDTO("DENIED", "❌ You must be logged in to disburse salary.");
        }
        return salaryService.disburseSalary(request);
    }

    @PutMapping("/update")
    public ApiResponseDTO updateSalary(@RequestBody com.academic.erp.dto.UpdateSalaryRequestDTO request) {
        if (request.getLoggedInEmployeeId() == null) {
            return new ApiResponseDTO("DENIED", "❌ You must be logged in to update salary.");
        }
        return salaryService.updateSalaryRecord(request);
    }

    @GetMapping("/history")
    public List<SalaryHistoryDTO> getSalaryHistory() {
        return salaryService.getAllSalaryHistory();
    }

    @GetMapping("/history/{employeeId}")
    public List<SalaryHistoryDTO> getSalaryHistoryByEmployee(@PathVariable Long employeeId) {
        return salaryService.getSalaryHistoryByEmployee(employeeId);
    }

    @PostMapping("/delete")
    public ApiResponseDTO deleteSalary(@RequestBody com.academic.erp.dto.DeleteSalaryRequestDTO request) {
        if (request.getLoggedInEmployeeId() == null) {
            return new ApiResponseDTO("DENIED", "❌ You must be logged in to delete salary.");
        }
        return salaryService.deleteSalaryRecord(request);
    }
}
