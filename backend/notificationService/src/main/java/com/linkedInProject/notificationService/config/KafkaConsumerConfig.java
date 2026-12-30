package com.linkedInProject.notificationService.config;

import com.linkedInProject.notificationService.connectionsService.event.ConnectionRequestAccepted;
import com.linkedInProject.notificationService.connectionsService.event.ConnectionRequestSent;
import com.linkedInProject.notificationService.postsService.event.PostCreated;
import com.linkedInProject.notificationService.postsService.event.PostLiked;
import org.apache.kafka.clients.consumer.ConsumerConfig;
import org.apache.kafka.common.serialization.LongDeserializer;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.ConcurrentKafkaListenerContainerFactory;
import org.springframework.kafka.core.ConsumerFactory;
import org.springframework.kafka.core.DefaultKafkaConsumerFactory;
import org.springframework.kafka.support.serializer.JsonDeserializer;

import java.util.HashMap;
import java.util.Map;

@Configuration
public class KafkaConsumerConfig {

    @Value("${spring.kafka.bootstrap-servers}")
    private String bootstrapServers;

    @Value("${spring.application.name}")
    private String groupId;

    private <T> ConsumerFactory<Long, T> consumerFactory(Class<T> targetType) {
        JsonDeserializer<T> deserializer = new JsonDeserializer<>(targetType);
        deserializer.ignoreTypeHeaders();
        deserializer.addTrustedPackages("*");

        Map<String, Object> props = new HashMap<>();
        props.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, bootstrapServers);
        props.put(ConsumerConfig.GROUP_ID_CONFIG, groupId);
        props.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");
        props.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, LongDeserializer.class);
        return new DefaultKafkaConsumerFactory<>(props, new LongDeserializer(), deserializer);
    }

    @Bean
    public ConcurrentKafkaListenerContainerFactory<Long, PostCreated> postCreatedListenerFactory() {
        ConcurrentKafkaListenerContainerFactory<Long, PostCreated> factory = new ConcurrentKafkaListenerContainerFactory<>();
        factory.setConsumerFactory(consumerFactory(PostCreated.class));
        return factory;
    }

    @Bean
    public ConcurrentKafkaListenerContainerFactory<Long, PostLiked> postLikedListenerFactory() {
        ConcurrentKafkaListenerContainerFactory<Long, PostLiked> factory = new ConcurrentKafkaListenerContainerFactory<>();
        factory.setConsumerFactory(consumerFactory(PostLiked.class));
        return factory;
    }

    @Bean
    public ConcurrentKafkaListenerContainerFactory<Long, ConnectionRequestSent> connectionRequestSentListenerFactory() {
        ConcurrentKafkaListenerContainerFactory<Long, ConnectionRequestSent> factory = new ConcurrentKafkaListenerContainerFactory<>();
        factory.setConsumerFactory(consumerFactory(ConnectionRequestSent.class));
        return factory;
    }

    @Bean
    public ConcurrentKafkaListenerContainerFactory<Long, ConnectionRequestAccepted> connectionRequestAcceptedListenerFactory() {
        ConcurrentKafkaListenerContainerFactory<Long, ConnectionRequestAccepted> factory = new ConcurrentKafkaListenerContainerFactory<>();
        factory.setConsumerFactory(consumerFactory(ConnectionRequestAccepted.class));
        return factory;
    }
}
