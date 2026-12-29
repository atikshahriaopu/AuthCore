package user_management_system.dto;

import java.util.Map;

public record ErrorResponse(String message, Map<String, String> fieldErrors) {
    public ErrorResponse(String message) {
        this(message, Map.of());
    }
}
