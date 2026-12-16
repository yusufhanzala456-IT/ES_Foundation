package com.esfoundation.backend.service;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class LiveRoomService {

    public static class LiveRoomState {
        public final String roomId;
        public final List strokes = new ArrayList<>();
        public final List chats = new ArrayList<>();
        public final List raisedHands = new ArrayList<>();
        public boolean active = true;

        public LiveRoomState(String roomId) {
            this.roomId = roomId;
        }
    }

    private final Map<String, LiveRoomState> rooms = new ConcurrentHashMap<>();

    public synchronized LiveRoomState getOrCreateRoom(String roomId) {
        String key = normalizeRoomId(roomId);
        return rooms.computeIfAbsent(key, LiveRoomState::new);
    }

    public synchronized Map<String, Object> getSnapshot(String roomId) {
        LiveRoomState room = getOrCreateRoom(roomId);
        Map<String, Object> snap = new LinkedHashMap<>();
        snap.put("type", "SNAPSHOT");
        snap.put("roomId", room.roomId);
        snap.put("active", room.active);
        snap.put("strokes", new ArrayList<>(room.strokes));
        snap.put("chats", new ArrayList<>(room.chats));
        snap.put("raisedHands", new ArrayList<>(room.raisedHands));
        return snap;
    }

    public synchronized Map<String, Object> addStroke(String roomId, Map<String, Object> payload) {
        LiveRoomState room = getOrCreateRoom(roomId);
        room.active = true;
        Map<String, Object> event = new LinkedHashMap<>(payload);
        event.put("type", "DRAW");
        room.strokes.add(event);
        return event;
    }

    public synchronized Map<String, Object> clearBoard(String roomId, String sender) {
        LiveRoomState room = getOrCreateRoom(roomId);
        room.strokes.clear();
        Map<String, Object> event = new LinkedHashMap<>();
        event.put("type", "CLEAR");
        event.put("sender", sender);
        return event;
    }

    public synchronized Map<String, Object> addChat(String roomId, Map<String, Object> payload) {
        LiveRoomState room = getOrCreateRoom(roomId);
        Map<String, Object> msg = new LinkedHashMap<>();
        msg.put("type", "CHAT");
        msg.put("sender", String.valueOf(payload.getOrDefault("sender", "Student")));
        msg.put("role", String.valueOf(payload.getOrDefault("role", "STUDENT")));
        msg.put("text", String.valueOf(payload.getOrDefault("text", "")).trim());
        if (!String.valueOf(msg.get("text")).isEmpty()) {
            room.chats.add(msg);
            if (room.chats.size() > 200) {
                room.chats.remove(0);
            }
        }
        return msg;
    }

    public synchronized Map<String, Object> updateHand(String roomId, String userKey, String sender, String action) {
        LiveRoomState room = getOrCreateRoom(roomId);
        String cleanUser = (userKey != null && !userKey.isBlank()) ? userKey.trim() : sender;
        room.raisedHands.removeIf(item ->
                item instanceof Map<?, ?> map
                        && cleanUser.equalsIgnoreCase(String.valueOf(map.get("userKey")))
        );

        if ("RAISE".equalsIgnoreCase(action)) {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("userKey", cleanUser);
            entry.put("sender", sender);
            entry.put("timestamp", System.currentTimeMillis());
            room.raisedHands.add(entry);
        }

        Map<String, Object> event = new LinkedHashMap<>();
        event.put("type", "HAND_QUEUE");
        event.put("raisedHands", new ArrayList<>(room.raisedHands));
        return event;
    }

    public Map<String, Object> endClass(String roomId, String sender) {
        String key = normalizeRoomId(roomId);
        rooms.remove(key); // Ephemeral: wipe everything from memory
        Map<String, Object> event = new LinkedHashMap<>();
        event.put("type", "CLASS_ENDED");
        event.put("roomId", key);
        event.put("endedBy", sender);
        return event;
    }

    private String normalizeRoomId(String roomId) {
        return (roomId == null || roomId.isBlank()) ? "default-room" : roomId.trim();
    }
}