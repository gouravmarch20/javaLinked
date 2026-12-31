package com.linkedInProject.uploaderService;

import com.linkedInProject.uploaderService.service.UploadCategory;
import com.linkedInProject.uploaderService.service.UploaderService;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.util.Set;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequiredArgsConstructor
@RequestMapping("/file")
public class UploaderController {

    private final UploaderService uploaderService;

    @PostMapping
    public ResponseEntity<String> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam(name = "category", defaultValue = "PROFILE") UploadCategory category) {
        if (file.isEmpty() || file.getSize() > 5 * 1024 * 1024
                || file.getContentType() == null
                || !Set.of("image/jpeg", "image/png", "image/webp", "image/gif").contains(file.getContentType())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Select a JPG, PNG, WebP or GIF image up to 5 MB");
        }
        String url = uploaderService.upload(file, category);
        return ResponseEntity.ok(url);
    }
}
