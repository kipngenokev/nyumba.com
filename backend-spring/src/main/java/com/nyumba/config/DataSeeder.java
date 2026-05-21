package com.nyumba.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.nyumba.model.*;
import com.nyumba.repo.*;
import com.nyumba.util.Ids;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {
  private final AdminRepository admins;
  private final AgentRepository agents;
  private final ListingRepository listings;
  private final InquiryRepository inquiries;
  private final PasswordEncoder encoder;
  private final ObjectMapper json;

  public DataSeeder(AdminRepository admins, AgentRepository agents, ListingRepository listings,
                    InquiryRepository inquiries, PasswordEncoder encoder, ObjectMapper json) {
    this.admins = admins;
    this.agents = agents;
    this.listings = listings;
    this.inquiries = inquiries;
    this.encoder = encoder;
    this.json = json;
  }

  private static String img(String id) {
    return "https://images.unsplash.com/photo-" + id + "?auto=format&fit=crop&w=1200&q=70";
  }

  @Override
  public void run(String... args) throws Exception {
    if (admins.count() > 0) return; // already seeded

    String pw = encoder.encode("password123");
    String adminPw = encoder.encode("admin123");

    Admin admin = new Admin();
    admin.setId(Ids.newId());
    admin.setName("Nyumba Admin");
    admin.setEmail("admin@nyumba.test");
    admin.setPasswordHash(adminPw);
    admins.save(admin);

    Agent grace = newAgent("Grace Mwende", "grace@nyumba.test", "0712345678", "Mwende Properties", pw, admin.getId());
    Agent david = newAgent("David Kiprop", "david@nyumba.test", "0798765432", "Rift Valley Homes", pw, admin.getId());
    agents.save(grace);
    agents.save(david);

    listings.save(listing(grace.getId(), "Sunlit 1 Bedroom in Kilimani", "ONE_BR", 38000,
        "Kilimani, Nairobi", "https://maps.google.com/?q=Kilimani+Nairobi",
        "A bright corner unit with floor-to-ceiling windows, an open kitchen and a generous balcony overlooking quiet gardens. Walking distance to Yaya Centre.",
        List.of("WiFi", "Parking", "Water 24/7", "Backup Power", "CCTV", "Lift", "Balcony"),
        List.of("1502672260266-1c1ef2d93688", "1493809842364-78817add7ffb")));

    listings.save(listing(grace.getId(), "Cozy Bedsitter near Juja Town", "BEDSITTER", 9500,
        "Juja, Kiambu", "https://maps.google.com/?q=Juja+Kiambu",
        "Affordable and secure bedsitter perfect for students and young professionals. Tiled floors, instant shower and 24/7 water. 5 minutes from JKUAT.",
        List.of("Water 24/7", "Security Guard", "Hot Shower", "WiFi"),
        List.of("1505691938895-1758d7feb511")));

    listings.save(listing(david.getId(), "Modern 2 Bedroom Apartment, Nakuru", "TWO_BR", 28000,
        "Milimani, Nakuru", "https://maps.google.com/?q=Milimani+Nakuru",
        "Spacious two bedroom with master ensuite, fitted wardrobes and a large living area. Family-friendly compound with ample parking and a children's play area.",
        List.of("Parking", "Water 24/7", "Borehole", "CCTV", "Security Guard", "Garden", "DSTV Ready"),
        List.of("1560448204-e02f11c3d0e2", "1560185007-cde436f6a4d0")));

    listings.save(listing(david.getId(), "Executive Studio in Westlands", "STUDIO", 45000,
        "Westlands, Nairobi", "https://maps.google.com/?q=Westlands+Nairobi",
        "Fully furnished studio in a serviced building. Gym, rooftop lounge and high-speed fibre included. Ideal for expats and busy professionals.",
        List.of("WiFi", "Furnished", "Gym", "Lift", "Backup Power", "CCTV", "Swimming Pool"),
        List.of("1522708323590-d24dbb6b0267", "1567767292278-a4f21aa2d36e")));

    listings.save(listing(grace.getId(), "Family 3 Bedroom Maisonette, Syokimau", "MAISONETTE", 65000,
        "Syokimau, Machakos", "https://maps.google.com/?q=Syokimau",
        "Double-storey maisonette in a gated community with own compound. Three bedrooms, a study, DSQ and a small garden. Close to the SGR station.",
        List.of("Parking", "Borehole", "Backup Power", "Security Guard", "Garden", "Pet Friendly"),
        List.of("1564013799919-ab600027ffc6", "1576941089067-2de3c901e126")));

    listings.save(listing(david.getId(), "Affordable 1 Bedroom in Roysambu", "ONE_BR", 16000,
        "Roysambu, Nairobi", null,
        "Neat one bedroom in a secure block along Thika Road. Reliable water, backup power and matatu stage at the gate. Great value for the location.",
        List.of("Water 24/7", "Backup Power", "Security Guard", "CCTV"),
        List.of("1554995207-c18c203602cb")));

    Listing first = listings.findByAgentIdOrderByCreatedAtDesc(grace.getId()).stream()
        .reduce((a, b) -> b).orElse(null); // earliest created
    if (first != null) {
      Inquiry iq = new Inquiry();
      iq.setId(Ids.newId());
      iq.setListingId(first.getId());
      iq.setAgentId(grace.getId());
      iq.setName("Peter Njoroge");
      iq.setEmail("peter@example.com");
      iq.setPhone("0722000111");
      iq.setMessage("Hi Grace, is this unit still available for viewing this weekend?");
      inquiries.save(iq);
    }

    System.out.println("Seeded admin (admin@nyumba.test / admin123), 2 agents (password123) and listings.");
  }

  private Agent newAgent(String name, String email, String phone, String agency, String pw, String adminId) {
    Agent a = new Agent();
    a.setId(Ids.newId());
    a.setName(name);
    a.setEmail(email);
    a.setPhone(phone);
    a.setAgency(agency);
    a.setPasswordHash(pw);
    a.setVerified(true);
    a.setActive(true);
    a.setCreatedById(adminId);
    return a;
  }

  private Listing listing(String agentId, String title, String type, int price, String location,
                          String mapLink, String description, List<String> amenities, List<String> imageIds) {
    Listing l = new Listing();
    l.setId(Ids.newId());
    l.setTitle(title);
    l.setSlug(Ids.uniqueSlug(title));
    l.setType(type);
    l.setPrice(price);
    l.setLocation(location);
    l.setMapLink(mapLink);
    l.setDescription(description);
    l.setAgentId(agentId);
    l.setAvailable(true);
    try {
      l.setAmenities(json.writeValueAsString(amenities));
    } catch (Exception e) {
      l.setAmenities("[]");
    }
    for (String id : imageIds) {
      l.getMedia().add(new Media(Ids.newId(), img(id), "IMAGE"));
    }
    return l;
  }
}
