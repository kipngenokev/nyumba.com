package com.nyumba;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.io.File;

@SpringBootApplication
public class NyumbaApplication {
  public static void main(String[] args) {
    // SQLite/uploads need their parent directories to exist before the datasource opens.
    new File(System.getenv().getOrDefault("DATA_DIR", "data")).mkdirs();
    new File(System.getenv().getOrDefault("UPLOADS_DIR", "uploads")).mkdirs();
    SpringApplication.run(NyumbaApplication.class, args);
  }
}
