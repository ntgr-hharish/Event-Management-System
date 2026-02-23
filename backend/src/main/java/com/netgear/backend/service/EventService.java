package com.netgear.backend.service;

import com.netgear.backend.model.Event;
import com.netgear.backend.repository.EventRepository;
import com.netgear.backend.search.EventDocument;
import com.netgear.backend.search.EventSearchRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;


import java.util.List;

@Service
public class EventService {

    private final EventRepository eventRepository;
    private final EventSearchRepository searchRepository;

    public EventService(EventRepository eventRepository,
                        EventSearchRepository searchRepository) {
        this.eventRepository = eventRepository;
        this.searchRepository = searchRepository;
    }

    @Cacheable(value = "events")
    public List<Event> getAllEvents() {
        return eventRepository.findAll();
    }

    public Event getEventById(String id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Event not found with id: " + id));
    }

    // Mongo + Elasticsearch
    @CacheEvict(value = "events", allEntries = true)
    public Event createEvent(Event event) {
        event.setAvailableSeats(event.getTotalSeats());
        Event saved = eventRepository.save(event);

        EventDocument doc = new EventDocument(
                saved.getId(),
                saved.getName(),
                saved.getLocation(),
                saved.getDate()
        );

        searchRepository.save(doc);
        return saved;
    }

    // Elasticsearch
    public List<EventDocument> searchByName(String name) {
        return searchRepository.findByNameContaining(name);
    }

    public List<EventDocument> searchByLocation(String location) {
        return searchRepository.findByLocationContaining(location);
    }
}

