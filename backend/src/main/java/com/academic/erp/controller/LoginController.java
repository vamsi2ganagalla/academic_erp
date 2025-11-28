package com.academic.erp.controller;

import com.academic.erp.dto.LoginRequestDTO;
import com.academic.erp.dto.LoginResponseDTO;
import com.academic.erp.model.Employee;
import com.academic.erp.repository.EmployeeRepository;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/login")
public class LoginController {

    private final EmployeeRepository employeeRepository;

    public LoginController(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    @PostMapping
    public LoginResponseDTO login(@RequestBody LoginRequestDTO request) {
        if (request.getEmployeeId() == null || request.getEmail() == null || request.getEmail().trim().isEmpty()) {
            return  new LoginResponseDTO("INVALID", "Employee ID and email are required.", null, null, null);
        }

        // Find employee by ID and email
        Optional<Employee> employeeOpt = employeeRepository.findByEmployeeIdAndEmailIgnoreCase(
                request.getEmployeeId(),
                request.getEmail().trim()
        );

        if (employeeOpt.isEmpty()) {
            return new LoginResponseDTO("INVALID", "These details do not belong to an accounts employee. Invalid details.", null, null, null);
        }

        Employee employee = employeeOpt.get();

        // Check if employee belongs to Accounts department
        if (employee.getDepartment() == null || 
            !employee.getDepartment().getName().equalsIgnoreCase("Accounts")) {
            return new LoginResponseDTO("INVALID", "These details do not belong to an accounts employee. Invalid details.", null, null, null);
        }

        // Valid login
        String fullName = employee.getFirstName() + " " + employee.getLastName();
        return new LoginResponseDTO(
                "SUCCESS",
                "Login successful",
                employee.getEmployeeId(),
                fullName,
                employee.getEmail()
        );
    }
}

