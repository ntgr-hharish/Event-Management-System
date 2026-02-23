package com.netgear.backend.service;

import com.netgear.backend.model.Ticket;
import com.netgear.backend.repository.TicketRepository;
import org.springframework.stereotype.Service;

@Service
public class TicketService {

    private final TicketRepository ticketRepository;

    public TicketService(TicketRepository ticketRepository) {
        this.ticketRepository = ticketRepository;
    }

    public void createTicket(String bookingId) {

        Ticket ticket = new Ticket();
        ticket.setBookingId(bookingId);
        ticket.setStatus("CONFIRMED");

        ticketRepository.save(ticket);
    }
}
