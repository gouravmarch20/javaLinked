package com.linkedInProject.postService.exception;

import lombok.Data;


@Data

public class BadRequestException extends RuntimeException {
    public BadRequestException(String message){
        super(message);
    }
}