package com.tgs.tgsBackend.service;

import com.tgs.tgsBackend.model.UserInventory;
import com.tgs.tgsBackend.repository.UserInventoryRepository;
import com.tgs.tgsBackend.repository.UserRepository;
import com.tgs.tgsBackend.model.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Collections;

@Service
public class InventoryService {

    @Autowired
    private UserInventoryRepository repository;
    
    @Autowired
    private UserRepository userRepository;

    public List<UserInventory> getAllInventoryForUser(String email) {
        User user = userRepository.findByEmail(email).orElse(null);
        if (user != null) {
            return repository.findByUserId(user.getId());
        }
        return Collections.emptyList();
    }

    public UserInventory saveCard(UserInventory card, String email) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        card.setUserId(user.getId());
        return repository.save(card);
    }
}
