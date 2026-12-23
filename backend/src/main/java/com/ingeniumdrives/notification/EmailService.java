package com.ingeniumdrives.notification;

import com.ingeniumdrives.config.AppProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final AppProperties appProperties;
    private final JavaMailSender mailSender;

    @Async
    public void sendEmail(String to, String subject, String body) {
        String provider = appProperties.getEmail().getProvider();
        if ("smtp".equalsIgnoreCase(provider)) {
            try {
                SimpleMailMessage msg = new SimpleMailMessage();
                msg.setFrom(appProperties.getEmail().getFrom());
                msg.setTo(to);
                msg.setSubject(subject);
                msg.setText(body);
                mailSender.send(msg);
                log.info("SMTP email sent to {} | subject={}", to, subject);
            } catch (Exception ex) {
                log.error("Failed to send SMTP email to {}: {}", to, ex.getMessage());
            }
        } else {
            log.info("[MOCK EMAIL] to={} | subject={} | body={}", to, subject, body);
        }
    }
}
