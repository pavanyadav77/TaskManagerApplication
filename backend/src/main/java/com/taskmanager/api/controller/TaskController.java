package com.taskmanager.api.controller;

import com.taskmanager.api.dto.AiSuggestRequest;
import com.taskmanager.api.dto.AiSuggestResponse;
import com.taskmanager.api.dto.TaskRequest;
import com.taskmanager.api.dto.TaskResponse;
import com.taskmanager.api.service.AiService;
import com.taskmanager.api.service.TaskService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class TaskController {

    private final TaskService taskService;
    private final AiService aiService;

    @PostMapping
    public ResponseEntity<TaskResponse> createTask(@RequestBody TaskRequest request, Principal principal) {
        // principal.getName() extracts the validated username securely from the JWT token trace
        TaskResponse createdTask = taskService.createTask(request, principal.getName());
        return new ResponseEntity<>(createdTask, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<TaskResponse>> getAllTasks(Principal principal) {
        List<TaskResponse> tasks = taskService.getAllTasks(principal.getName());
        return ResponseEntity.ok(tasks);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TaskResponse> getTaskById(@PathVariable Long id, Principal principal) {
        try {
            TaskResponse task = taskService.getTaskById(id, principal.getName());
            return ResponseEntity.ok(task);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<TaskResponse> updateTask(
            @PathVariable Long id,
            @RequestBody TaskRequest request,
            Principal principal) {
        try {
            TaskResponse updatedTask = taskService.updateTask(id, request, principal.getName());
            return ResponseEntity.ok(updatedTask);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long id, Principal principal) {
        try {
            taskService.deleteTask(id, principal.getName());
            return ResponseEntity.noContent().build();
        } catch (RuntimeException ex) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }

    @PostMapping("/ai-suggest")
    public ResponseEntity<AiSuggestResponse> getAiSuggestions(
            @RequestBody AiSuggestRequest request,
            Principal principal) {

        // Protected by JWT context verification step automatically
        AiSuggestResponse suggestion = aiService.getAiSuggestion(request);
        return ResponseEntity.ok(suggestion);
    }
}