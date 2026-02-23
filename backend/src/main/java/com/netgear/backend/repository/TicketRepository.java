package com.netgear.backend.repository;

import com.netgear.backend.model.Ticket;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface TicketRepository
        extends MongoRepository<Ticket, String> {
}
