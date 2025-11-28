package com.academic.erp.repository;

import java.util.List;
import com.academic.erp.model.EmployeeSalary;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SalaryRepository extends JpaRepository<EmployeeSalary, Long> {
    List<EmployeeSalary> findByEmployeeEmployeeId(Long employeeId);
}