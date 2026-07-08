package com.taskmanager.api.dto;

import com.taskmanager.api.model.Priority;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AiSuggestResponse {
    private String suggestedDescription;
    private Priority suggestedPriority;
}
