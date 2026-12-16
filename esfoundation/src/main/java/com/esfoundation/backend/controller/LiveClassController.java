package com.esfoundation.backend.controller;

import com.esfoundation.backend.model.User;
import com.esfoundation.backend.service.BatchAccessService;
import com.esfoundation.backend.service.LiveRoomService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.util.Map;

@Controller
@RequiredArgsConstructor
public class LiveClassController {

    private final LiveRoomService liveRoomService;
    private final BatchAccessService batchAccessService;

    private Long extractCourseIdFromRoom(String roomId) {
        if (roomId == null) return null;
        String digits = roomId.replaceAll("[^0-9]", "");
        if (digits.isBlank()) return null;
        try {
            return Long.valueOf(digits);
        } catch (NumberFormatException ex) {
            return null;
        }
    }

    private boolean isAllowedForRoom(String roomId, Principal principal) {
        Long courseId = extractCourseIdFromRoom(roomId);
        if (courseId == null || principal == null) {
            return false;
        }
        User user = batchAccessService.resolveUser(principal);
        return batchAccessService.canAccessCourse(user, courseId);
    }

    private String resolveSender(Map<String, Object> payload, Principal principal) {
        if (payload != null && payload.get("sender") != null && !String.valueOf(payload.get("sender")).isBlank()) {
            return String.valueOf(payload.get("sender")).trim();
        }
        return principal != null ? principal.getName() : "User";
    }

    private String resolveRole(Map<String, Object> payload) {
        if (payload == null || payload.get("role") == null) {
            return "STUDENT";
        }
        return String.valueOf(payload.get("role")).trim().toUpperCase();
    }

    private boolean isTeacherOrAdmin(String role) {
        return "TEACHER".equals(role) || "ADMIN".equals(role);
    }

    @MessageMapping("/live/{roomId}/join")
    @SendTo("/topic/live/{roomId}")
    public Map<String, Object> joinRoom(@DestinationVariable String roomId, Principal principal) {
        if (!isAllowedForRoom(roomId, principal)) {
            return Map.of("type", "ERROR", "message", "You are not enrolled in this batch live class");
        }
        return liveRoomService.getSnapshot(roomId);
    }

    @MessageMapping("/live/{roomId}/draw")
    @SendTo("/topic/live/{roomId}")
    public Map<String, Object> drawStroke(
            @DestinationVariable String roomId,
            @Payload Map<String, Object> payload,
            Principal principal
    ) {
        if (!isAllowedForRoom(roomId, principal)) {
            return Map.of("type", "ERROR", "message", "Batch access denied");
        }
        String role = resolveRole(payload);
        if (!isTeacherOrAdmin(role)) {
            return Map.of("type", "ERROR", "message", "Only teacher can draw on the live board");
        }
        payload.putIfAbsent("sender", resolveSender(payload, principal));
        return liveRoomService.addStroke(roomId, payload);
    }

    @MessageMapping("/live/{roomId}/clear")
    @SendTo("/topic/live/{roomId}")
    public Map<String, Object> clearBoard(
            @DestinationVariable String roomId,
            @Payload(required = false) Map<String, Object> payload,
            Principal principal
    ) {
        if (!isAllowedForRoom(roomId, principal)) {
            return Map.of("type", "ERROR", "message", "Batch access denied");
        }
        String role = resolveRole(payload);
        if (!isTeacherOrAdmin(role)) {
            return Map.of("type", "ERROR", "message", "Only teacher can clear the live board");
        }
        return liveRoomService.clearBoard(roomId, resolveSender(payload, principal));
    }

    @MessageMapping("/live/{roomId}/chat")
    @SendTo("/topic/live/{roomId}")
    public Map<String, Object> sendChat(
            @DestinationVariable String roomId,
            @Payload Map<String, Object> payload,
            Principal principal
    ) {
        if (!isAllowedForRoom(roomId, principal)) {
            return Map.of("type", "ERROR", "message", "You are not enrolled in this batch");
        }
        if (payload == null) {
            return Map.of("type", "ERROR", "message", "Empty chat payload");
        }
        payload.put("sender", resolveSender(payload, principal));
        payload.put("role", resolveRole(payload));
        return liveRoomService.addChat(roomId, payload);
    }

    @MessageMapping("/live/{roomId}/hand")
    @SendTo("/topic/live/{roomId}")
    public Map<String, Object> handleHand(
            @DestinationVariable String roomId,
            @Payload Map<String, Object> payload,
            Principal principal
    ) {
        if (!isAllowedForRoom(roomId, principal)) {
            return Map.of("type", "ERROR", "message", "You are not enrolled in this batch");
        }
        String sender = resolveSender(payload, principal);
        String userKey = payload != null && payload.get("userKey") != null
                ? String.valueOf(payload.get("userKey"))
                : sender;
        String action = payload != null && payload.get("action") != null
                ? String.valueOf(payload.get("action"))
                : "RAISE";
        return liveRoomService.updateHand(roomId, userKey, sender, action);
    }

    @MessageMapping("/live/{roomId}/end")
    @SendTo("/topic/live/{roomId}")
    public Map<String, Object> endClass(
            @DestinationVariable String roomId,
            @Payload(required = false) Map<String, Object> payload,
            Principal principal
    ) {
        if (!isAllowedForRoom(roomId, principal)) {
            return Map.of("type", "ERROR", "message", "Batch access denied");
        }
        String role = resolveRole(payload);
        if (!isTeacherOrAdmin(role)) {
            return Map.of("type", "ERROR", "message", "Only teacher can end the live class");
        }
        return liveRoomService.endClass(roomId, resolveSender(payload, principal));
    }
}