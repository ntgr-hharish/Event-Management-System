package com.netgear.backend.controller;

import com.netgear.backend.model.Event;
import com.netgear.backend.search.EventDocument;
import com.netgear.backend.service.EventService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/events")
@CrossOrigin
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    @PostMapping
    public Event create(@RequestBody Event event) {
        return eventService.createEvent(event);
    }

    @GetMapping
    public List<Event> getAll() {
        return eventService.getAllEvents();
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable String id) {
        try {
            return ResponseEntity.ok(eventService.getEventById(id));
        } catch (RuntimeException ex) {
            return ResponseEntity.status(404).body(ex.getMessage());
        }
    }

    @GetMapping("/search/name")
    public List<EventDocument> searchByName(@RequestParam String q) {
        return eventService.searchByName(q);
    }

    @GetMapping("/search/location")
    public List<EventDocument> searchByLocation(@RequestParam String q) {
        return eventService.searchByLocation(q);
    }
}


