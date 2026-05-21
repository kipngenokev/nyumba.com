package com.nyumba.service;

import com.nyumba.dto.Dtos.MediaDto;
import com.nyumba.error.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class UploadService {
  private static final long MAX_IMAGE_BYTES = 5L * 1024 * 1024;
  private static final long MAX_VIDEO_BYTES = 50L * 1024 * 1024;
  private static final Set<String> IMAGE_TYPES = Set.of("image/jpeg", "image/png", "image/webp");
  private static final Set<String> VIDEO_TYPES = Set.of("video/mp4", "video/webm");
  private static final Map<String, String> EXT = Map.of(
      "image/jpeg", "jpg", "image/png", "png", "image/webp", "webp",
      "video/mp4", "mp4", "video/webm", "webm");

  private final Path uploadsDir;

  public UploadService(@Value("${nyumba.uploads-dir}") String dir) {
    this.uploadsDir = Paths.get(dir);
  }

  public MediaDto store(MultipartFile file) {
    if (file == null || file.isEmpty()) throw new ApiException(400, "No file provided.");
    String type = file.getContentType();
    boolean isImage = type != null && IMAGE_TYPES.contains(type);
    boolean isVideo = type != null && VIDEO_TYPES.contains(type);
    if (!isImage && !isVideo) {
      throw new ApiException(415, "Unsupported format. Use JPG, PNG, WebP, MP4 or WebM.");
    }
    if (isImage && file.getSize() > MAX_IMAGE_BYTES) {
      throw new ApiException(413, "File too large. Images must be under 5 MB.");
    }
    if (isVideo && file.getSize() > MAX_VIDEO_BYTES) {
      throw new ApiException(413, "File too large. Videos must be under 50 MB.");
    }

    try {
      Files.createDirectories(uploadsDir);
      String filename = UUID.randomUUID() + "." + EXT.get(type);
      file.transferTo(uploadsDir.resolve(filename).toAbsolutePath());
      return new MediaDto("/uploads/" + filename, isImage ? "IMAGE" : "VIDEO");
    } catch (IOException e) {
      throw new ApiException(500, "Could not save the file.");
    }
  }
}
