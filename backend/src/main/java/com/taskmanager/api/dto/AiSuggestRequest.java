package com.taskmanager.api.dto;

import com.taskmanager.api.model.Priority;
import lombok.Data;

@Data
public class AiSuggestRequest {
    private String title;
    private String priority;
}