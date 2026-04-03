package com.guidegym.service;

import com.guidegym.dto.response.UserResponse;
import com.guidegym.entity.Role;
import com.guidegym.entity.User;
import com.guidegym.entity.UserStatus;
import com.guidegym.exception.BadRequestException;
import com.guidegym.exception.ResourceNotFoundException;
import com.guidegym.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers(Role role, UserStatus status) {
        List<User> users;

        if (role != null && status != null) {
            users = userRepository.findAll().stream()
                    .filter(u -> u.getRole() == role && u.getStatus() == status)
                    .collect(Collectors.toList());
        } else if (role != null) {
            users = userRepository.findAllByRole(role);
        } else if (status != null) {
            users = userRepository.findAllByStatus(status);
        } else {
            users = userRepository.findAll();
        }

        return users.stream()
                .map(this::mapToUserResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<UserResponse> searchUsers(String query) {
        List<User> users = userRepository.searchByNameOrEmail(query);
        return users.stream()
                .map(this::mapToUserResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        return mapToUserResponse(user);
    }

    @Transactional
    public UserResponse blockUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        if (user.getStatus() == UserStatus.BLOCKED) {
            throw new BadRequestException("User is already blocked");
        }

        user.setStatus(UserStatus.BLOCKED);
        user = userRepository.save(user);
        return mapToUserResponse(user);
    }

    @Transactional
    public UserResponse unblockUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        if (user.getStatus() != UserStatus.BLOCKED) {
            throw new BadRequestException("User is not blocked");
        }

        user.setStatus(UserStatus.ACTIVE);
        user = userRepository.save(user);
        return mapToUserResponse(user);
    }

    private UserResponse mapToUserResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .phoneNumber(user.getPhoneNumber())
                .role(user.getRole().name())
                .status(user.getStatus().name())
                .profileImageUrl(user.getProfileImageUrl())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
