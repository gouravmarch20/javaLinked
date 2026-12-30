package com.linkedInProject.connectionService.event;

import lombok.Data;

@Data
public class UserCreated {
    private Long userId;
    private String name;
}
