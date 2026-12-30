package com.linkedInProject.notificationService.consumer;

import com.linkedInProject.notificationService.connectionsService.event.ConnectionRequestAccepted;
import com.linkedInProject.notificationService.connectionsService.event.ConnectionRequestSent;
import com.linkedInProject.notificationService.service.NotificationService;
import org.junit.jupiter.api.Test;
import static org.mockito.Mockito.*;

class ConnectionsConsumerTest {
    @Test
    void requestGoesToReceiverAndAcceptanceGoesToSender() {
        NotificationService service = mock(NotificationService.class);
        ConnectionsConsumer consumer = new ConnectionsConsumer(service);
        ConnectionRequestSent sent = new ConnectionRequestSent();
        sent.setSenderId(1L);
        sent.setReceiverId(2L);
        consumer.requestSent(sent);
        verify(service).addNotification(argThat(n -> n.getUserId().equals(2L)));

        ConnectionRequestAccepted accepted = new ConnectionRequestAccepted();
        accepted.setSenderId(1L);
        accepted.setReceiverId(2L);
        consumer.requestAccepted(accepted);
        verify(service).addNotification(argThat(n -> n.getUserId().equals(1L)));
    }
}
