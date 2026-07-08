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
        this.restClient = RestClient.builder()
                .baseUrl("https://generativelanguage.googleapis.com/v1beta")
                .build();
        this.objectMapper = new ObjectMapper();
    }

    @Override
    public AiSuggestResponse getAiSuggestion(AiSuggestRequest request) {
        try {
            // Using the ultra-fast and optimized free tier model
            String targetModel = "gemini-2.5-flash";

            String systemPrompt = "You are an elite software project coordinator. Analyze the task title and output a valid JSON object only. " +
                    "The JSON schema must match this layout exactly: " +
                    "{\"suggestedDescription\": \"detailed architectural breakdown steps\", \"suggestedPriority\": \"HIGH\" or \"MEDIUM\" or \"LOW\"}. " +
                    "Do not wrap the response in markdown blocks like ```json.";

            String userPrompt = "Optimize this objective: " + request.getTitle() + " (Current Context Priority: " + request.getPriority() + ")";

            String combinedPrompt = systemPrompt + "\n\nTask Context:\n" + userPrompt;

            Map<String, Object> requestBody = Map.of(
                    "contents", List.of(
                            Map.of("parts", List.of(
                                    Map.of("text", combinedPrompt)
                            ))
                    )
            );

            String rawResponse = restClient.post()
                    .uri(uriBuilder -> uriBuilder
                            .path("/models/" + targetModel + ":generateContent")
                            .queryParam("key", apiKey)
                            .build())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestBody)
                    .retrieve()
                    .body(String.class);

            JsonNode rootNode = objectMapper.readTree(rawResponse);
            String aiGeneratedText = rootNode.path("candidates")
                    .get(0)
                    .path("content")
                    .path("parts")
                    .get(0)
                    .path("text")
                    .asText()
                    .trim();

            if (aiGeneratedText.startsWith("```json")) {
                aiGeneratedText = aiGeneratedText.substring(7);
            } else if (aiGeneratedText.startsWith("```")) {
                aiGeneratedText = aiGeneratedText.substring(3);
            }
            if (aiGeneratedText.endsWith("```")) {
                aiGeneratedText = aiGeneratedText.substring(0, aiGeneratedText.length() - 3);
            }
            aiGeneratedText = aiGeneratedText.trim();

            // Deserializes directly into your custom Response DTO structure
            return objectMapper.readValue(aiGeneratedText, AiSuggestResponse.class);

        } catch (Exception e) {
            System.err.println("!!! AI SUGGESTION ERROR DETECTED !!!");
            e.printStackTrace();

            Priority fallbackPriority = Priority.MEDIUM;
            try {
                if (request.getPriority() != null) {
                    fallbackPriority = Priority.valueOf(request.getPriority().toUpperCase());
                }
            } catch (IllegalArgumentException ex) {
            }

            return new AiSuggestResponse(
                    "Backend Notice:\nAI analysis temporarily unavailable. Please draft details manually.",
                    fallbackPriority
            );
        }
    }
}