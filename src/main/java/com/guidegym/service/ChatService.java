package com.guidegym.service;

import com.guidegym.dto.request.SendMessageRequest;
import com.guidegym.dto.response.MessageResponse;
import com.guidegym.entity.Message;
import com.guidegym.entity.User;
import com.guidegym.exception.ForbiddenException;
import com.guidegym.exception.ResourceNotFoundException;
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

    @Transactional
    public MessageResponse sendMessage(Long senderId, SendMessageRequest request) {
        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new ResourceNotFoundException("Sender not found"));
        User receiver = userRepository.findById(request.getReceiverId())
                .orElseThrow(() -> new ResourceNotFoundException("Receiver not found"));

        if (senderId.equals(request.getReceiverId())) {
            throw new ForbiddenException("Cannot send message to yourself");
        }

        Message message = Message.builder()
                .sender(sender)
                .receiver(receiver)
                .content(request.getContent())
                .isRead(false)
                .build();
        message = messageRepository.save(message);

        return mapToResponse(message);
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
