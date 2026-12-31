package com.linkedInProject.uploaderService;

import com.cloudinary.Cloudinary;
import com.cloudinary.Uploader;
import com.linkedInProject.uploaderService.service.CloudinaryUploaderService;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.Map;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class UploadFolderTest {
    @Test
    void routesUploadsToAllowedFoldersOnly() throws Exception {
        Cloudinary cloud = mock(Cloudinary.class);
        Uploader uploader = mock(Uploader.class);
        when(cloud.uploader()).thenReturn(uploader);
        when(uploader.upload(any(), anyMap())).thenReturn(Map.of("secure_url", "https://example.test/photo.jpg"));
        var controller = new UploaderController(new CloudinaryUploaderService(cloud));
        var mvc = MockMvcBuilders.standaloneSetup(controller).build();
        var file = new MockMultipartFile("file", "photo.jpg", "image/jpeg", new byte[]{1});
        mvc.perform(multipart("/file").file(file)).andExpect(status().isOk());
        mvc.perform(multipart("/file").file(file).param("category", "POST")).andExpect(status().isOk());
        mvc.perform(multipart("/file").file(file).param("category", "COVER")).andExpect(status().isOk());
        mvc.perform(multipart("/file").file(file).param("category", "../other")).andExpect(status().isBadRequest());
        for (String folder : new String[]{"profiles", "posts", "covers"}) {
            verify(uploader).upload(any(), eq(Map.of("resource_type", "image", "folder", "javaLinked/" + folder)));
        }
        verifyNoMoreInteractions(uploader);
    }
}
