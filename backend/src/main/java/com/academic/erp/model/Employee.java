package com.academic.erp.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "employees")
@Data
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long employeeId;

    @Enumerated(EnumType.STRING)
    private Title title;

    private String firstName;
    private String lastName;
    private String email;
    private String photographPath;

    @ManyToOne
    @JoinColumn(name = "department_id", nullable = false)
    private Department department;
}
