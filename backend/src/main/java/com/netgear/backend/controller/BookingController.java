package com.netgear.backend.controller;

import com.netgear.backend.model.Booking;
import com.netgear.backend.service.BookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    @PostMapping
    public ResponseEntity<?> book(@RequestBody Booking booking) {
        try {
            return ResponseEntity.ok(bookingService.book(booking));
        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    @GetMapping("/my")
    public List<Booking> getMyBookings(Authentication authentication) {
        String username = authentication.getName();
        return bookingService.getBookingsByUser(username);
    }
}
