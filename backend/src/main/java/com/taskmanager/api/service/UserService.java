package com.taskmanager.api.service;


import com.taskmanager.api.dto.RegisterRequest;
import com.taskmanager.api.model.User;

public interface UserService {
    User registerUser(RegisterRequest request);
    User getUserByUsername(String username);
}
