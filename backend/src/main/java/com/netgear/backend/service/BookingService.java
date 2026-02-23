package com.netgear.backend.service;

import com.netgear.backend.messaging.TicketProducer;
import com.netgear.backend.model.Booking;
import com.netgear.backend.model.Event;
import com.netgear.backend.repository.BookingRepository;
import com.netgear.backend.repository.EventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.concurrent.TimeUnit;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private TicketProducer ticketProducer;

    @Autowired
    private StringRedisTemplate redisTemplate;

    public List<Booking> getBookingsByUser(String userId) {
        return bookingRepository.findByUserId(userId);
    }

    @CacheEvict(value = "events", allEntries = true)
    public Booking book(Booking booking) {

        String lockKey = "LOCK_EVENT_" + booking.getEventId();

        Boolean acquired = redisTemplate.opsForValue()
                .setIfAbsent(lockKey, "LOCKED", 10, TimeUnit.SECONDS);

        if (acquired == null || !acquired) {
            throw new RuntimeException("Another booking is in progress, please try again");
        }

        try {
            Event event = eventRepository.findById(booking.getEventId())
                    .orElseThrow(() -> new RuntimeException("Event not found"));

            if (event.getAvailableSeats() < booking.getSeats()) {
                throw new RuntimeException("Only " + event.getAvailableSeats()
                        + " seats available, requested " + booking.getSeats());
            }

            event.setAvailableSeats(event.getAvailableSeats() - booking.getSeats());
            eventRepository.save(event);

            booking.setStatus("CONFIRMED");
            Booking saved = bookingRepository.save(booking);

            ticketProducer.send(saved.getId());

            return saved;

        } finally {
            redisTemplate.delete(lockKey);
        }
    }
}
