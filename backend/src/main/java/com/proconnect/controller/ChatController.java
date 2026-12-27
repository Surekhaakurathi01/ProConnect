package com.proconnect.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.proconnect.exception.ApiException;
import com.proconnect.model.ChatMessage;
import com.proconnect.model.Professional;
import com.proconnect.repository.ChatMessageRepository;
import com.proconnect.repository.ProfessionalRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/chat")
public class ChatController {
    private static final Map<String, String> LANG_NAMES = Map.of(
            "en", "English",
            "es", "Spanish",
            "fr", "French",
            "hi", "Hindi",
            "de", "German"
    );

    private final ProfessionalRepository proRepo;
    private final ChatMessageRepository chatRepo;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient = HttpClient.newHttpClient();
    private final String geminiApiKey;
    private final String geminiModel;

    public ChatController(ProfessionalRepository proRepo,
                          ChatMessageRepository chatRepo,
                          ObjectMapper objectMapper,
                          @Value("${proconnect.gemini.api-key:}") String geminiApiKey,
                          @Value("${proconnect.gemini.model:gemini-3.8-flash}") String geminiModel) {
        this.proRepo = proRepo;
        this.chatRepo = chatRepo;
        this.objectMapper = objectMapper;
        this.geminiApiKey = geminiApiKey == null ? "" : geminiApiKey.trim();
        this.geminiModel = geminiModel == null || geminiModel.isBlank() ? "gemini-3.8-flash" : geminiModel.trim();
    }

    @PostMapping
    public Map<String, Object> chat(@RequestBody Map<String, Object> body) {
        String message = body.get("message") == null ? "" : String.valueOf(body.get("message")).trim();
        String language = body.get("language") == null ? "en" : String.valueOf(body.get("language")).trim();
        String sessionId = body.get("sessionId") == null ? "default" : String.valueOf(body.get("sessionId")).trim();

        if (message.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Message is required.");
        }

        chatRepo.save(new ChatMessage(sessionId, "user", message, language));

        String reply = null;
        String source = "built-in";
        if (!geminiApiKey.isEmpty()) {
            reply = callGemini(message, language);
            if (reply != null) {
                source = "gemini";
            }
        }
        if (reply == null) {
            reply = buildFallbackReply(message, language);
        }

        chatRepo.save(new ChatMessage(sessionId, "bot", reply, language));
        return Map.of("reply", reply, "language", language, "source", source);
    }

    @GetMapping("/history")
    public Map<String, Object> history(@RequestParam(defaultValue = "default") String sessionId) {
        return Map.of("messages", chatRepo.findBySessionIdOrderByIdAsc(sessionId));
    }

    private String callGemini(String message, String language) {
        try {
            List<Professional> pros = proRepo.findAllByOrderByIdAsc();
            String proSummary = pros.stream()
                    .map(p -> p.getName() + " - " + p.getProfession() + " (" + p.getPrice() + ", rating " + p.getRating() + ")")
                    .collect(Collectors.joining("\n"));
            String targetLang = LANG_NAMES.getOrDefault(language, "English");

            String prompt = "You are the ProConnect AI Assistant. Reply concisely in " + targetLang
                    + ". Available professionals:\n" + proSummary + "\n\nUser message: " + message;

            String payload = objectMapper.writeValueAsString(Map.of(
                    "contents", List.of(Map.of(
                            "role", "user",
                            "parts", List.of(Map.of("text", prompt))
                    ))
            ));

            String url = "https://generativelanguage.googleapis.com/v1beta/models/"
                    + URLEncoder.encode(geminiModel, StandardCharsets.UTF_8)
                    + ":generateContent?key="
                    + URLEncoder.encode(geminiApiKey, StandardCharsets.UTF_8);

            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(payload))
                    .build();

            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
                System.err.println("[Gemini API] Request failed with HTTP " + resp.statusCode()
                        + " (model: " + geminiModel + "). Falling back to built-in responder.");
                return null;
            }

            JsonNode root = objectMapper.readTree(resp.body());
            JsonNode textNode = root.path("candidates").path(0).path("content").path("parts").path(0).path("text");
            if (textNode.isMissingNode() || textNode.asText().isBlank()) {
                return null;
            }
            return textNode.asText().trim();
        } catch (Exception e) {
            System.err.println("[Gemini API] Error calling Gemini: " + e.getClass().getSimpleName());
            return null;
        }
    }

    private String buildFallbackReply(String message, String language) {
        String lower = message.toLowerCase();
        String prefix = "en".equals(language) ? "" : "[" + language.toUpperCase() + "] ";
        List<Professional> pros = proRepo.findAllByOrderByIdAsc();

        List<Professional> matched = pros.stream()
                .filter(p -> lower.contains(p.getProfession().toLowerCase())
                        || lower.contains(p.getName().toLowerCase())
                        || (lower.contains("web") && p.getProfession().toLowerCase().contains("web"))
                        || (lower.contains("design") && p.getProfession().toLowerCase().contains("design"))
                        || (lower.contains("tutor") && p.getProfession().toLowerCase().contains("tutor"))
                        || (lower.contains("electric") && p.getProfession().toLowerCase().contains("electric"))
                        || (lower.contains("plumb") && p.getProfession().toLowerCase().contains("plumb"))
                        || (lower.contains("photo") && p.getProfession().toLowerCase().contains("photo")))
                .toList();

        if (!matched.isEmpty()) {
            String list = matched.stream().limit(3)
                    .map(p -> p.getName() + " (" + p.getProfession() + ", " + p.getPrice() + ", ★" + p.getRating() + ")")
                    .collect(Collectors.joining("; "));
            return prefix + "We found these professionals for you: " + list + ". Visit Search or Professionals to book now!";
        }
        if (lower.contains("book") || lower.contains("appointment") || lower.contains("hire")) {
            return prefix + "Go to Search or Professionals, click 'Book Now', choose date, time, and payment method, then confirm.";
        }
        if (lower.contains("support") || lower.contains("help") || lower.contains("ticket")) {
            return prefix + "Open the Support page (/support) to submit a ticket for our Customer Support team.";
        }
        return prefix + "Thanks for reaching out about \"" + message + "\". Explore " + pros.size()
                + " verified professionals on ProConnect — try asking about a Web Developer, Electrician, or Designer!";
    }
}
