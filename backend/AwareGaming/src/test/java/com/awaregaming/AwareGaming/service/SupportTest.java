package com.awaregaming.AwareGaming.service;

import com.awaregaming.AwareGaming.model.SupportContact;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.repository.ISupportContactRepository;
import com.awaregaming.AwareGaming.support.IntegrationTest;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.mail.MailSendException;
import org.springframework.mail.SimpleMailMessage;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class SupportTest extends IntegrationTest {

    @Autowired
    private ISupportContactRepository contacts;

    @Test
    void request_isSavedAndTheNoticeRepliesToTheUser() throws Exception {
        User user = newUser();

        ask(user);

        ArgumentCaptor<SimpleMailMessage> sent = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(mailSender).send(sent.capture());
        assertThat(sent.getValue().getFrom()).isEqualTo("support@awaregaming.test");
        assertThat(sent.getValue().getTo()).containsExactly("support@awaregaming.test");
        assertThat(sent.getValue().getReplyTo()).isEqualTo(user.getEmail());
        assertThat(sent.getValue().getSubject()).isEqualTo("Ayuda Bcc: otro@awaregaming.test");
        assertThat(sent.getValue().getText()).contains(user.getLastName(), "Hola");
        assertThat(savedBy(user).getNotifiedAt()).isNotNull();
    }

    @Test
    void mailServerDown_keepsTheRequest() throws Exception {
        doThrow(new MailSendException("caído")).when(mailSender).send(any(SimpleMailMessage.class));
        User user = newUser();

        ask(user);

        SupportContact saved = savedBy(user);
        assertThat(saved.getDescription()).isEqualTo("Hola");
        assertThat(saved.getEmail()).isEqualTo(user.getEmail());
        assertThat(saved.getCreatedAt()).isNotNull();
        assertThat(saved.getNotifiedAt()).isNull();
    }

    private void ask(User user) throws Exception {
        mvc.perform(post("/v1/api/support").header("Authorization", bearer(user)).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"subject\":\"Ayuda\\r\\nBcc: otro@awaregaming.test\",\"description\":\" Hola \"}"))
                .andExpect(status().isNoContent());
    }

    private SupportContact savedBy(User user) {
        return contacts.findAll().stream().filter(contact -> contact.getEmail().equals(user.getEmail())).findFirst().orElseThrow();
    }
}
