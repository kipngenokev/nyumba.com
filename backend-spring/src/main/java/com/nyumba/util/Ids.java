package com.nyumba.util;

import java.security.SecureRandom;
import java.util.UUID;

public final class Ids {
  private static final SecureRandom RANDOM = new SecureRandom();
  private static final String ALPHANUM = "abcdefghijklmnopqrstuvwxyz0123456789";

  private Ids() {}

  public static String newId() {
    return UUID.randomUUID().toString().replace("-", "");
  }

  public static String slugify(String input) {
    String base = input == null ? "" : input.toLowerCase()
        .replaceAll("[^a-z0-9\\s-]", "")
        .trim()
        .replaceAll("\\s+", "-")
        .replaceAll("-+", "-");
    if (base.length() > 60) base = base.substring(0, 60);
    return base.isEmpty() ? "listing" : base;
  }

  public static String uniqueSlug(String input) {
    StringBuilder suffix = new StringBuilder();
    for (int i = 0; i < 5; i++) suffix.append(ALPHANUM.charAt(RANDOM.nextInt(ALPHANUM.length())));
    return slugify(input) + "-" + suffix;
  }
}
