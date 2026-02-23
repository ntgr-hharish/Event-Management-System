
package com.netgear.backend.messaging;

import com.netgear.backend.model.Ticket;
import com.netgear.backend.repository.BookingRepository;
import com.netgear.backend.repository.TicketRepository;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;

@Service
public class TicketConsumer {

    private final TicketRepository ticketRepository;
    private final BookingRepository bookingRepository;

    public TicketConsumer(TicketRepository ticketRepository,
                          BookingRepository bookingRepository) {
        this.ticketRepository = ticketRepository;
        this.bookingRepository = bookingRepository;
    }

    @RabbitListener(queues = "ticket.queue")
    public void consume(String bookingId) {

        // 🧾 Create ticket
        Ticket ticket = new Ticket();
        ticket.setBookingId(bookingId);
        ticket.setStatus("ISSUED");

        ticketRepository.save(ticket);

        // ✅ Update booking
        bookingRepository.findById(bookingId).ifPresent(booking -> {
            booking.setStatus("TICKET_ISSUED");
            bookingRepository.save(booking);
        });

        System.out.println("🎟 Ticket issued for booking: " + bookingId);
    }
}
