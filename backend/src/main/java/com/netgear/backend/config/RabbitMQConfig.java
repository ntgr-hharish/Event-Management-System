package com.netgear.backend.config;

import org.springframework.amqp.core.*;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String EXCHANGE = "ticket.exchange";
    public static final String QUEUE = "ticket.queue";
    public static final String ROUTING_KEY = "ticket.create";

    @Bean
    public DirectExchange ticketExchange() {
        return new DirectExchange(EXCHANGE);
    }

    @Bean
    public Queue ticketQueue() {
        return new Queue(QUEUE, true);
    }

    @Bean
    public Binding ticketBinding() {
        return BindingBuilder
                .bind(ticketQueue())
                .to(ticketExchange())
                .with(ROUTING_KEY);
    }
}
