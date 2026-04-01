package com.tgs.tgsBackend.controller;

import com.tgs.tgsBackend.model.UserInventory;
import com.tgs.tgsBackend.service.InventoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;

import java.util.List;

@RestController
@RequestMapping("/api/inventory")
@CrossOrigin(origins = "*") // Para permitir peticiones desde React luego
public class InventoryController {

    @Autowired
    private InventoryService inventoryService;

    @GetMapping
    public List<UserInventory> getAll(Principal principal) {
        return inventoryService.getAllInventoryForUser(principal.getName());
    }

    @PostMapping
    public ResponseEntity<UserInventory> addCard(@RequestBody UserInventory card, Principal principal) {
        UserInventory saved = inventoryService.saveCard(card, principal.getName());
        return ResponseEntity.ok(saved);
    }
}
