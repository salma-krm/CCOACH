package com.guidegym.service;

import com.guidegym.dto.request.SendMessageRequest;
import com.guidegym.dto.response.MessageResponse;
import com.guidegym.entity.ClientProfile;
import com.guidegym.entity.Message;
import com.guidegym.entity.Role;
import com.guidegym.entity.User;
import com.guidegym.exception.ForbiddenException;
import com.guidegym.exception.ResourceNotFoundException;
import com.guidegym.repository.ClientProfileRepository;
import com.guidegym.repository.MessageRepository;
import com.guidegym.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final ClientProfileRepository clientProfileRepository;

    @Transactional
    public MessageResponse sendMessage(Long senderId, SendMessageRequest request) {
        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new ResourceNotFoundException("Sender not found"));
        User receiver = userRepository.findById(request.getReceiverId())
                .orElseThrow(() -> new ResourceNotFoundException("Receiver not found"));

        if (senderId.equals(request.getReceiverId())) {
            throw new ForbiddenException("Cannot send message to yourself");
        }


        validateCoachClientRelationship(sender, receiver);

        Message message = Message.builder()
                .sender(sender)
                .receiver(receiver)
                .content(request.getContent())
                .isRead(false)
                .build();
        message = messageRepository.save(message);

        return mapToResponse(message);
    }

    private void validateCoachClientRelationship(User sender, User receiver) {
        User clientUser;
        User coachUser;

        if (sender.getRole() == Role.CLIENT && receiver.getRole() == Role.COACH) {
            clientUser = sender;
            coachUser = receiver;
        } else if (sender.getRole() == Role.COACH && receiver.getRole() == Role.CLIENT) {
            clientUser = receiver;
            coachUser = sender;
        } else {
            // Admin or same-role messaging: no restriction
            return;
        }

        ClientProfile clientProfile = clientProfileRepository.findByUserId(clientUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Client profile not found"));

        if (clientProfile.getCoach() == null
                || !clientProfile.getCoach().getUser().getId().equals(coachUser.getId())) {
            throw new ForbiddenException("Vous devez avoir un abonnement actif avec ce coach pour envoyer des messages");
        }
    }

    @Transactional(readOnly = true)
    public List<MessageResponse> getConversation(Long userId, Long otherUserId) {
        List<Message> messages = messageRepository
                .findConversationBetweenUsers(userId, otherUserId);
        return messages.stream().map(this::mapToResponse).toList();
    }

    @Transactional
    public void markAsRead(Long userId, Long senderId) {
        List<Message> unread = messageRepository.findByReceiverIdAndSenderIdAndIsReadFalse(userId, senderId);
        unread.forEach(msg -> msg.setIsRead(true));
        messageRepository.saveAll(unread);
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {
        return messageRepository.countByReceiverIdAndIsReadFalse(userId);
    }

    @Transactional(readOnly = true)
    public List<java.util.Map<String, Object>> getChatContacts(Long userId) {
        List<Long> contactIds = messageRepository.findChatContactIds(userId);
        return contactIds.stream().map(contactId -> {
            User contact = userRepository.findById(contactId).orElse(null);
            if (contact == null) return null;
            java.util.Map<String, Object> map = new java.util.LinkedHashMap<>();
            map.put("id", contact.getId());
            map.put("firstName", contact.getFirstName());
            map.put("lastName", contact.getLastName());
            messageRepository.findLastMessageBetween(userId, contactId).ifPresent(msg -> {
                map.put("lastMessage", msg.getContent());
                map.put("lastMessageAt", msg.getCreatedAt());
            });
            return map;
        }).filter(java.util.Objects::nonNull).toList();
    }

    private MessageResponse mapToResponse(Message message) {
        return MessageResponse.builder()
                .id(message.getId())
                .senderId(message.getSender().getId())
                .senderName(message.getSender().getFirstName() + " " + message.getSender().getLastName())
                .receiverId(message.getReceiver().getId())
                .receiverName(message.getReceiver().getFirstName() + " " + message.getReceiver().getLastName())
                .content(message.getContent())
                .isRead(message.getIsRead())
                .createdAt(message.getCreatedAt())
                .build();
    }
}
