package com.taskmanager.api.service;

import com.taskmanager.api.dto.AiSuggestRequest;
import com.taskmanager.api.dto.AiSuggestResponse;
import com.taskmanager.api.model.Priority;
import org.hibernate.sql.exec.spi.PrimaryOperation;

public interface AiService {
    AiSuggestResponse getAiSuggestion(AiSuggestRequest request);
}