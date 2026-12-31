package com.linkedInProject.uploaderService.service;

public enum UploadCategory {
    PROFILE("profiles"), POST("posts"), COVER("covers");

    private final String folder;

    UploadCategory(String folder) {
        this.folder = "javaLinked/" + folder;
    }

    public String folder() {
        return folder;
    }
}
