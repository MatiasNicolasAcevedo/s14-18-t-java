package com.awaregaming.AwareGaming.service;

import com.awaregaming.AwareGaming.dto.SupportContactRequestDto;
import com.awaregaming.AwareGaming.model.SupportContact;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.repository.ISupportContactRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.time.Clock;

@Slf4j
@Service
public class SupportContactService {

    private final ISupportContactRepository repository;
    private final JavaMailSender mailSender;
    private final String supportAddress;
    private final Clock clock;

    public SupportContactService(ISupportContactRepository repository, JavaMailSender mailSender,
                                 @Value("${spring.mail.username}") String supportAddress, Clock clock) {
        this.repository = repository;
        this.mailSender = mailSender;
        this.supportAddress = supportAddress;
        this.clock = clock;
    }

    /** Primero se guarda; el mail es un aviso. Sin transacción, para no retener una conexión mientras responde el SMTP. */
    public void send(SupportContactRequestDto request, User user) {
        SupportContact contact = repository.save(SupportContact.builder()
                .user(user).firstName(user.getFirstName()).lastName(user.getLastName()).email(user.getEmail())
                .subject(request.subject().replaceAll("\\s+", " ").strip()).description(request.description().strip())
                .createdAt(clock.instant())
                .build());
        try {
            mailSender.send(notice(contact));
            contact.setNotifiedAt(clock.instant());
            repository.save(contact);
        } catch (MailException e) {
            log.error("El pedido de soporte {} quedó guardado, pero el aviso no salió", contact.getIdSupportContact(), e);
        }
    }

    /** Sale desde la cuenta de soporte: si dijera venir del usuario, los filtros de spam lo frenarían. */
    private SimpleMailMessage notice(SupportContact contact) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(supportAddress);
        message.setTo(supportAddress);
        message.setReplyTo(contact.getEmail());
        message.setSubject(contact.getSubject());
        message.setText("""
                Usuario: %s %s
                Correo: %s
                Mensaje: %s""".formatted(contact.getFirstName(), contact.getLastName(), contact.getEmail(), contact.getDescription()));
        return message;
    }
}
