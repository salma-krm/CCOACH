package com.guidegym.controller;

import com.guidegym.dto.request.SendMessageRequest;
import com.guidegym.dto.response.ApiResponse;
import com.guidegym.dto.response.MessageResponse;
import com.guidegym.security.CustomUserDetails;
import com.guidegym.service.ChatService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
@Tag(name = "Chat")
public class ChatController {

    private final ChatService chatService;
    private final SimpMessagingTemplate messagingTemplate;

    @PostMapping("/send")
    public ResponseEntity<ApiResponse<MessageResponse>> sendMessage(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody SendMessageRequest request) {
        MessageResponse response = chatService.sendMessage(userDetails.getUserId(), request);
        // Also send via WebSocket
        messagingTemplate.convertAndSendToUser(
                String.valueOf(request.getReceiverId()),
                "/queue/messages",
                response);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/conversation/{otherUserId}")
    public ResponseEntity<ApiResponse<List<MessageResponse>>> getConversation(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long otherUserId) {
        List<MessageResponse> messages = chatService.getConversation(userDetails.getUserId(), otherUserId);
        return ResponseEntity.ok(ApiResponse.success(messages));
    }

    @PostMapping("/read/{senderId}")
    public ResponseEntity<ApiResponse<Void>> markAsRead(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long senderId) {
        chatService.markAsRead(userDetails.getUserId(), senderId);
        return ResponseEntity.ok(ApiResponse.success("Messages marked as read", null));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<ApiResponse<Long>> getUnreadCount(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        long count = chatService.getUnreadCount(userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success(count));
    }

    @GetMapping("/contacts")
    public ResponseEntity<ApiResponse<List<java.util.Map<String, Object>>>> getChatContacts(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        var contacts = chatService.getChatContacts(userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success(contacts));
    }

    @MessageMapping("/chat.send")
    public void handleWebSocketMessage(@Payload SendMessageRequest request, Principal principal) {
        if (principal instanceof org.springframework.security.authentication.UsernamePasswordAuthenticationToken auth
                && auth.getPrincipal() instanceof CustomUserDetails userDetails) {
            MessageResponse response = chatService.sendMessage(userDetails.getUserId(), request);
            messagingTemplate.convertAndSendToUser(
                    String.valueOf(request.getReceiverId()),
                    "/queue/messages",
                    response);
        }
    }
}
