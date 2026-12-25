package com.awaregaming.AwareGaming.service;

import com.awaregaming.AwareGaming.dto.SupportContactRequestDto;
import com.awaregaming.AwareGaming.model.User;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

class SupportContactServiceTest {

    @Test
    void send_comesFromSupportAndRepliesToTheUser() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        User user = User.builder().firstName("Ana").lastName("Prueba").email("ana@awaregaming.test").build();

        new SupportContactService(mailSender, "soporte@awaregaming.test")
                .send(new SupportContactRequestDto("Ayuda\r\nBcc: otro@awaregaming.test", "Hola"), user);

        ArgumentCaptor<SimpleMailMessage> sent = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(mailSender).send(sent.capture());
        assertThat(sent.getValue().getFrom()).isEqualTo("soporte@awaregaming.test");
        assertThat(sent.getValue().getReplyTo()).isEqualTo("ana@awaregaming.test");
        assertThat(sent.getValue().getSubject()).isEqualTo("Ayuda Bcc: otro@awaregaming.test");
        assertThat(sent.getValue().getText()).contains("Ana Prueba", "Hola");
    }
}
