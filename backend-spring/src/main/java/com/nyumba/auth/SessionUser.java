package com.nyumba.auth;

public record SessionUser(String id, String role, String name, String email) {}
