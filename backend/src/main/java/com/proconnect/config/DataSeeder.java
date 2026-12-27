package com.proconnect.config;

import com.proconnect.model.*;
import com.proconnect.repository.*;
import com.proconnect.security.PasswordService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {
    private final UserRepository userRepo;
    private final ProfessionalRepository proRepo;
    private final BookingRepository bookingRepo;
    private final PortfolioItemRepository portfolioRepo;
    private final SupportTicketRepository ticketRepo;
    private final PasswordService passwordService;

    public DataSeeder(UserRepository userRepo,
                      ProfessionalRepository proRepo,
                      BookingRepository bookingRepo,
                      PortfolioItemRepository portfolioRepo,
                      SupportTicketRepository ticketRepo,
                      PasswordService passwordService) {
        this.userRepo = userRepo;
        this.proRepo = proRepo;
        this.bookingRepo = bookingRepo;
        this.portfolioRepo = portfolioRepo;
        this.ticketRepo = ticketRepo;
        this.passwordService = passwordService;
    }

    @Override
    public void run(String... args) {
        if (userRepo.count() == 0) {
            userRepo.saveAll(List.of(
                    new User("Neha Joshi", "neha@example.com", passwordService.hash("password123"), "user", "+91 9876500001"),
                    new User("Amit Singh", "amit@example.com", passwordService.hash("password123"), "user", "+91 9876500002"),
                    new User("Priya Sharma", "priya@example.com", passwordService.hash("password123"), "professional", "+91 9876543210"),
                    new User("Ravi Kumar", "ravi@example.com", passwordService.hash("password123"), "professional", "+91 9876543211"),
                    new User("Admin User", "admin@proconnect.com", passwordService.hash("admin123"), "admin", "+91 9000000001"),
                    new User("Support Agent", "support@proconnect.com", passwordService.hash("support123"), "customer-support", "+91 9000000002")
            ));
        }

        if (proRepo.count() == 0) {
            Long priyaUserId = userRepo.findByEmailIgnoreCase("priya@example.com").map(User::getId).orElse(null);
            Long raviUserId = userRepo.findByEmailIgnoreCase("ravi@example.com").map(User::getId).orElse(null);

            proRepo.saveAll(List.of(
                    new Professional(priyaUserId, "Priya Sharma", "priya@example.com", "Web Developer", "B.Tech (CSE)", "3 years", "₹1500/hr", 4.9, "+91 9876543210", "https://randomuser.me/api/portraits/women/18.jpg"),
                    new Professional(raviUserId, "Ravi Kumar", "ravi@example.com", "Electrician", "ITI Certified", "5 years", "₹700/visit", 4.7, "+91 9876543211", "https://randomuser.me/api/portraits/men/22.jpg"),
                    new Professional(null, "Anjali Patel", "anjali@example.com", "Graphic Designer", "BFA", "4 years", "₹1800/hr", 4.8, "+91 9876543212", "https://randomuser.me/api/portraits/women/45.jpg"),
                    new Professional(null, "Neha Joshi", "neha.tutor@example.com", "Math Tutor", "MSc Math", "6 years", "₹1200/hr", 4.9, "+91 9876543213", "https://randomuser.me/api/portraits/women/33.jpg"),
                    new Professional(null, "Rahul Mehta", "rahul@example.com", "Plumber", "Certified Technician", "7 years", "₹600/visit", 4.6, "+91 9876543214", "https://randomuser.me/api/portraits/men/31.jpg"),
                    new Professional(null, "Sneha Reddy", "sneha@example.com", "Content Writer", "MA English", "5 years", "₹900/article", 4.8, "+91 9876543215", "https://randomuser.me/api/portraits/women/65.jpg"),
                    new Professional(null, "Amit Verma", "amit.photo@example.com", "Photographer", "Diploma in Photography", "8 years", "₹2500/session", 4.9, "+91 9876543216", "https://randomuser.me/api/portraits/men/42.jpg"),
                    new Professional(null, "Divya Kapoor", "divya@example.com", "Makeup Artist", "Certified Beautician", "6 years", "₹2000/event", 4.7, "+91 9876543217", "https://randomuser.me/api/portraits/women/19.jpg"),
                    new Professional(null, "Karan Singh", "karan@example.com", "Fitness Trainer", "B.Sc (Sports Science)", "4 years", "₹1000/session", 4.8, "+91 9876543218", "https://randomuser.me/api/portraits/men/55.jpg"),
                    new Professional(null, "Meera Iyer", "meera@example.com", "Psychologist", "M.A. Psychology", "5 years", "₹1500/session", 4.9, "+91 9876543219", "https://randomuser.me/api/portraits/women/44.jpg")
            ));
        }

        if (portfolioRepo.count() == 0) {
            proRepo.findByEmailIgnoreCase("priya@example.com").ifPresent(priya -> portfolioRepo.saveAll(List.of(
                    new PortfolioItem(priya.getId(), "Website Project", "Developed a responsive e-commerce website with a modern UI and animations.", "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80"),
                    new PortfolioItem(priya.getId(), "App Design", "Designed a sleek and intuitive mobile app for user engagement.", "https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&w=800&q=80")
            )));
        }

        if (bookingRepo.count() == 0) {
            Long nehaId = userRepo.findByEmailIgnoreCase("neha@example.com").map(User::getId).orElse(null);
            Long amitId = userRepo.findByEmailIgnoreCase("amit@example.com").map(User::getId).orElse(null);
            Long priyaId = proRepo.findByNameIgnoreCase("Priya Sharma").map(Professional::getId).orElse(null);
            Long raviId = proRepo.findByNameIgnoreCase("Ravi Kumar").map(Professional::getId).orElse(null);

            bookingRepo.saveAll(List.of(
                    new Booking(nehaId, priyaId, "Neha Joshi", "neha@example.com", "Priya Sharma", "2026-12-29", "10:00", "UPI", "Paid", "Urgent landing page task", "Pending"),
                    new Booking(amitId, priyaId, "Amit Singh", "amit@example.com", "Priya Sharma", "2026-12-30", "14:00", "Credit Card", "Paid", "Project architecture discussion", "Confirmed"),
                    new Booking(amitId, raviId, "Amit Singh", "amit@example.com", "Ravi Kumar", "2026-12-31", "11:00", "Cash on Visit", "Pending", "Home wiring inspection", "Confirmed")
            ));
        }

        if (ticketRepo.count() == 0) {
            ticketRepo.saveAll(List.of(
                    new SupportTicket(null, "Priya Sharma", "priya@example.com", "Cannot login to account", "Pending", null),
                    new SupportTicket(null, "Ravi Kumar", "ravi@example.com", "Payment not reflecting", "Resolved", Instant.now()),
                    new SupportTicket(null, "Anjali Patel", "anjali@example.com", "Booking confirmation not received", "Pending", null),
                    new SupportTicket(null, "Neha Joshi", "neha@example.com", "Profile update error", "Pending", null),
                    new SupportTicket(null, "Karan Mehta", "karan.m@example.com", "Subscription cancellation issue", "Resolved", Instant.now()),
                    new SupportTicket(null, "Sneha Rao", "sneha.r@example.com", "Unable to upload documents", "Pending", null)
            ));
        }

        System.out.println("✅ ProConnect Spring Boot database ready (H2 file DB: ./data/proconnectdb)");
    }
}
