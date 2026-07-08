package com.taskmanager.api.service;

import com.taskmanager.api.dto.AiSuggestRequest;
import com.taskmanager.api.dto.AiSuggestResponse;

public interface AiService {
    AiSuggestResponse getAiSuggestion(AiSuggestRequest request);
}