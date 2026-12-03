package com.restaurant.MesondelDesierto.service.impl;

import com.restaurant.MesondelDesierto.dto.UserDto;
import com.restaurant.MesondelDesierto.entity.User;
import com.restaurant.MesondelDesierto.enums.UserRole;
import com.restaurant.MesondelDesierto.mapper.EntityDtoMapper;
import com.restaurant.MesondelDesierto.repository.UserRepo;
import com.restaurant.MesondelDesierto.security.JwtUtils;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class UserServicePublicRegistrationTest {
    @ParameterizedTest
    @NullSource
    @ValueSource(strings = {"USER", "ADMIN", "admin"})
    void publicRegistrationAlwaysStoresCustomerRole(String requestedRole) {
        UserRepo repository = mock(UserRepo.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        UserServiceImpl service = new UserServiceImpl(repository, encoder,
                mock(JwtUtils.class), mock(EntityDtoMapper.class));
        UserDto registration = new UserDto();
        registration.setEmail("cliente@example.test");
        registration.setPassword("test-input");
        registration.setRole(requestedRole);
        when(encoder.encode("test-input")).thenReturn("encoded-test-value");
        when(repository.save(any(User.class))).thenAnswer(call -> call.getArgument(0));

        assertEquals(200, service.registerUser(registration).getStatus());

        ArgumentCaptor<User> saved = ArgumentCaptor.forClass(User.class);
        verify(repository).save(saved.capture());
        assertEquals(UserRole.USER, saved.getValue().getRole());
        assertEquals("encoded-test-value", saved.getValue().getPassword());
    }
}
