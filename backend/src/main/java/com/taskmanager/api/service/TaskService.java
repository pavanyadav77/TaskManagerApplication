package com.taskmanager.api.service;

import com.taskmanager.api.dto.TaskRequest;
import com.taskmanager.api.dto.TaskResponse;
import java.util.List;

public interface TaskService {
    TaskResponse createTask(TaskRequest request, String username);
    List<TaskResponse> getAllTasks(String username);
    TaskResponse getTaskById(Long id, String username);
    TaskResponse updateTask(Long id, TaskRequest request, String username);
    void deleteTask(Long id, String username);
}