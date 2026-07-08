package com.taskmanager.api.dto;

import com.taskmanager.api.model.Priority;
import com.taskmanager.api.model.Status;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class TaskRequest {
    private String title;
    private String description;
    private LocalDate dueDate;
    private Priority priority;
    private Status status;
}
