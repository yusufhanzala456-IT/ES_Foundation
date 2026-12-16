package com.esfoundation.backend.controller;

import com.esfoundation.backend.dtos.request.NoteRequest;
import com.esfoundation.backend.dtos.response.NoteResponse;
import com.esfoundation.backend.service.NoteService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notes")
@RequiredArgsConstructor
public class NoteController {

    private final NoteService noteService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<NoteResponse> createNote(@RequestBody NoteRequest request) {
        return new ResponseEntity<>(noteService.createNote(request), HttpStatus.CREATED);
    }

    @GetMapping("/{noteId}")
    public ResponseEntity<NoteResponse> getNoteById(@PathVariable Long noteId) {
        return ResponseEntity.ok(noteService.getNoteById(noteId));
    }

    @GetMapping("/chapter/{chapterId}")
    public ResponseEntity<List<NoteResponse>> getNotesByChapterId(@PathVariable Long chapterId) {
        return ResponseEntity.ok(noteService.getNotesByChapterId(chapterId));
    }

    @DeleteMapping("/{noteId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Void> deleteNote(@PathVariable Long noteId) {
        noteService.deleteNote(noteId);
        return ResponseEntity.noContent().build();
    }
}