package com.academic.erp.service;

import com.academic.erp.dto.SalaryRequestDTO;
import com.academic.erp.dto.SalaryHistoryDTO;
import com.academic.erp.dto.ApiResponseDTO;
import com.academic.erp.model.Employee;
import com.academic.erp.model.EmployeeSalary;
import com.academic.erp.repository.EmployeeRepository;
import com.academic.erp.repository.SalaryRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class SalaryService {

    private final SalaryRepository salaryRepo;
    private final EmployeeRepository employeeRepo;

    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    public SalaryService(SalaryRepository salaryRepo, EmployeeRepository employeeRepo) {
        this.salaryRepo = salaryRepo;
        this.employeeRepo = employeeRepo;
    }

    // Disburse salary
    public ApiResponseDTO disburseSalary(SalaryRequestDTO request) {
        try {
            Long loggedInEmployeeId = request.getLoggedInEmployeeId();
            if (loggedInEmployeeId == null) {
                return new ApiResponseDTO("DENIED", "❌ Logged-in employee ID is required.");
            }

            if (request.getEmployeeIds() == null || request.getEmployeeIds().isEmpty()) {
                return new ApiResponseDTO("DENIED", "❌ At least one employee must be selected.");
            }

            // Prevent self-disbursement
            if (request.getEmployeeIds().contains(loggedInEmployeeId)) {
                return new ApiResponseDTO("DENIED", "❌ You cannot disburse salary to yourself.");
            }

            if (request.getPaymentDate() == null || request.getPaymentDate().trim().isEmpty()) {
                return new ApiResponseDTO("DENIED", "❌ Payment date is required.");
            }

            if (request.getAmount() == null || request.getAmount() <= 0) {
                return new ApiResponseDTO("DENIED", "❌ Amount must be greater than 0.");
            }

            LocalDate date = LocalDate.parse(request.getPaymentDate(), DATE_FORMAT);

            for (Long empId : request.getEmployeeIds()) {
                Employee employee = employeeRepo.findById(empId)
                        .orElseThrow(() -> new RuntimeException("❌ Employee not found: " + empId));

                EmployeeSalary salary = new EmployeeSalary();
                salary.setEmployee(employee);
                salary.setAmount(request.getAmount());
                salary.setDescription(request.getDescription() != null ? request.getDescription() : "Monthly Salary");
                salary.setPaymentDate(date);

                salaryRepo.save(salary);
            }

            return new ApiResponseDTO("SUCCESS", "✔ Salary disbursed successfully to " + request.getEmployeeIds().size() + " employee(s).");
        } catch (RuntimeException e) {
            return new ApiResponseDTO("ERROR", "❌ " + e.getMessage());
        } catch (Exception e) {
            return new ApiResponseDTO("ERROR", "❌ An error occurred while disbursing salary: " + e.getMessage());
        }
    }

    public ApiResponseDTO updateSalaryRecord(com.academic.erp.dto.UpdateSalaryRequestDTO request) {
        try {
            Long loggedInEmployeeId = request.getLoggedInEmployeeId();
            if (loggedInEmployeeId == null) {
                return new ApiResponseDTO("DENIED", "❌ Logged-in employee ID is required.");
            }

            if (request.getRecordId() == null) {
                return new ApiResponseDTO("DENIED", "❌ Record ID is required.");
            }

            if (request.getEmployeeId() == null) {
                return new ApiResponseDTO("DENIED", "❌ Employee ID is required.");
            }

            EmployeeSalary salary = salaryRepo.findById(request.getRecordId())
                    .orElseThrow(() -> new RuntimeException("❌ Salary record not found."));

            // Check if the record belongs to the specified employee
            if (!salary.getEmployee().getEmployeeId().equals(request.getEmployeeId())) {
                return new ApiResponseDTO("DENIED", "❌ Record ID and Employee ID do not match.");
            }

            // Prevent self-modification
            if (salary.getEmployee().getEmployeeId().equals(loggedInEmployeeId)) {
                return new ApiResponseDTO("DENIED", "❌ You cannot modify your own salary records.");
            }

            if (request.getAmount() != null && request.getAmount() > 0) {
                salary.setAmount(request.getAmount());
            }

            if (request.getDescription() != null && !request.getDescription().trim().isEmpty()) {
                salary.setDescription(request.getDescription());
            }

            if (request.getPaymentDate() != null && !request.getPaymentDate().trim().isEmpty()) {
                salary.setPaymentDate(LocalDate.parse(request.getPaymentDate(), DATE_FORMAT));
            }

            salaryRepo.save(salary);

            return new ApiResponseDTO("SUCCESS", "✔ Salary record updated successfully.");
        } catch (RuntimeException e) {
            return new ApiResponseDTO("ERROR", "❌ " + e.getMessage());
        } catch (Exception e) {
            return new ApiResponseDTO("ERROR", "❌ An error occurred while updating salary: " + e.getMessage());
        }
    }

    public List<SalaryHistoryDTO> getAllSalaryHistory() {
        return salaryRepo.findAll().stream()
                .map(record -> new SalaryHistoryDTO(
                        record.getId(),
                        record.getEmployee().getFirstName() + " " + record.getEmployee().getLastName(),
                        record.getEmployee().getDepartment().getName(),
                        record.getAmount(),
                        record.getPaymentDate(),
                        record.getDescription()
                )).toList();
    }

    public List<SalaryHistoryDTO> getSalaryHistoryByEmployee(Long employeeId) {
        return salaryRepo.findByEmployeeEmployeeId(employeeId).stream()
                .map(record -> new SalaryHistoryDTO(
                        record.getId(),
                        record.getEmployee().getFirstName() + " " + record.getEmployee().getLastName(),
                        record.getEmployee().getDepartment().getName(),
                        record.getAmount(),
                        record.getPaymentDate(),
                        record.getDescription()
                )).toList();
    }

    public ApiResponseDTO deleteSalaryRecord(com.academic.erp.dto.DeleteSalaryRequestDTO request) {
        try {
            Long loggedInEmployeeId = request.getLoggedInEmployeeId();
            if (loggedInEmployeeId == null) {
                return new ApiResponseDTO("DENIED", "❌ Logged-in employee ID is required.");
            }

            if (request.getRecordId() == null) {
                return new ApiResponseDTO("DENIED", "❌ Record ID is required.");
            }

            EmployeeSalary salary = salaryRepo.findById(request.getRecordId())
                    .orElseThrow(() -> new RuntimeException("❌ Salary record not found."));

            // Prevent self-deletion
            if (salary.getEmployee().getEmployeeId().equals(loggedInEmployeeId)) {
                return new ApiResponseDTO("DENIED", "❌ You cannot delete your own salary records.");
            }

            salaryRepo.deleteById(request.getRecordId());

            return new ApiResponseDTO("SUCCESS", "✔ Salary record deleted successfully.");
        } catch (RuntimeException e) {
            return new ApiResponseDTO("ERROR", "❌ " + e.getMessage());
        } catch (Exception e) {
            return new ApiResponseDTO("ERROR", "❌ An error occurred while deleting salary: " + e.getMessage());
        }
    }
}
