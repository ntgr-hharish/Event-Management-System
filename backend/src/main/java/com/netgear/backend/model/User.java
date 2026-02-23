package com.netgear.backend.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "users")
@Data   // <-- THIS IS CRITICAL
public class User {

    @Id
    private String id;

    private String username;
    private String password;
    private String role;
}


