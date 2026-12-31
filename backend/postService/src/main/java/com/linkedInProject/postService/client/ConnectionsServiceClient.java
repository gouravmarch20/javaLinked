package com.linkedInProject.postService.client;

import com.linkedInProject.postService.dto.PersonDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@FeignClient(name = "connection-service")
public interface ConnectionsServiceClient {
    @GetMapping("/connections")
    List<PersonDto> getFirstDegreeConnections(@RequestParam("userId") Long userId);
}
