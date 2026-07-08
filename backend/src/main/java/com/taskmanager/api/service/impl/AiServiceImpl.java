package com.taskmanager.api.service.impl;

import com.taskmanager.api.dto.AiSuggestRequest;
import com.taskmanager.api.dto.AiSuggestResponse;
import com.taskmanager.api.model.Priority;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.taskmanager.api.service.AiService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import java.util.List;
import java.util.Map;

@Service
public class AiServiceImpl implements AiService {

    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    @Value("${ai.api.key}")
    private String apiKey;

    public AiServiceImpl() {
        this.restClient = RestClient.builder().baseUrl("https://api.openai.com/v1").build();
        this.objectMapper = new ObjectMapper();
    }

    public AiSuggestResponse getAiSuggestion(AiSuggestRequest request) {
        try {
            // Force strict JSON format matching your DTO properties exactly
            String systemPrompt = "You are an elite software project coordinator. Analyze the task title and output a valid JSON object only. " +
                    "Do not include markdown wrappers like ```json. " +
                    "The JSON schema must match this layout exactly: " +
                    "{\"suggestedDescription\": \"detailed architectural breakdown steps\", \"suggestedPriority\": \"HIGH\" or \"MEDIUM\" or \"LOW\"}";

            String userPrompt = "Optimize this objective: " + request.getTitle() + " (Current Context Priority: " + request.getPriority() + ")";

            Map<String, Object> requestBody = Map.of(
                    "model", "gpt-4o-mini",
                    "messages", List.of(
                            Map.of("role", "system", "content", systemPrompt),
                            Map.of("role", "user", "content", userPrompt)
                    )
            );

            String rawResponse = restClient.post()
                    .uri("/chat/completions")
                    .header("Authorization", "Bearer " + apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestBody)
                    .retrieve()
                    .body(String.class);

            // Step 1: Dig the inner stringified content out of OpenAI's response layout
            JsonNode rootNode = objectMapper.readTree(rawResponse);
            String aiJsonContent = rootNode.path("choices").get(0).path("message").path("content").asText().trim();

            // Step 2: Parse that inner JSON directly into your newly updated AiSuggestResponse DTO
            return objectMapper.readValue(aiJsonContent, AiSuggestResponse.class);

        } catch (Exception e) {
            System.err.println("!!! AI SUGGESTION ERROR DETECTED !!!");
            e.printStackTrace();

            // Safe fallback matching your exact model structure
            Priority fallbackPriority = Priority.MEDIUM;
            try {
                if (request.getPriority() != null) {
                    fallbackPriority = Priority.valueOf(request.getPriority().toUpperCase());
                }
            } catch (IllegalArgumentException ex) {
                // Keep default MEDIUM if incoming string doesn't match enum fields
            }

            return new AiSuggestResponse(
                    "Backend Notice:\nAI analysis temporarily unavailable. Please draft details manually.",
                    fallbackPriority
            );
        }
    }
}