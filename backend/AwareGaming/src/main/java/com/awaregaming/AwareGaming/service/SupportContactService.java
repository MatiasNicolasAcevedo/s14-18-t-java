package com.awaregaming.AwareGaming.service;

import com.awaregaming.AwareGaming.dto.SupportContactRequestDto;
import com.awaregaming.AwareGaming.model.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;


@Service
public class SupportContactService {

    private final JavaMailSender mailSender;
    private final String supportAddress;

    public SupportContactService(JavaMailSender mailSender, @Value("${spring.mail.username}") String supportAddress) {
        this.mailSender = mailSender;
        this.supportAddress = supportAddress;
    }

    /** Sale desde la cuenta de soporte: si dijera venir del usuario, los filtros de spam lo frenarían. */
    public void send(SupportContactRequestDto request, User user) {
        String name = user.getFirstName() + " " + user.getLastName();
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(supportAddress);
        message.setTo(supportAddress);
        message.setReplyTo(user.getEmail());
        message.setSubject(request.subject().replaceAll("\\s+", " ").strip());
        message.setText("""
                Usuario: %s
                Correo: %s
                Mensaje: %s""".formatted(name, user.getEmail(), request.description()));
        mailSender.send(message);
    }
}
