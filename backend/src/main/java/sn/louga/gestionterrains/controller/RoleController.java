package sn.louga.gestionterrains.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sn.louga.gestionterrains.dto.request.RoleRequest;
import sn.louga.gestionterrains.dto.response.RoleResponse;
import sn.louga.gestionterrains.service.interfaces.IRoleService;

import java.util.List;

@RestController
@RequestMapping("/api/roles")
@RequiredArgsConstructor
public class RoleController {

    private final IRoleService roleService;

    @PostMapping
    public ResponseEntity<RoleResponse> creer(@Valid @RequestBody RoleRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(roleService.creer(request));
    }

    @GetMapping
    public ResponseEntity<List<RoleResponse>> listerTous() {
        return ResponseEntity.ok(roleService.listerTous());
    }

    @GetMapping("/{id}")
    public ResponseEntity<RoleResponse> trouverParId(@PathVariable Long id) {
        return ResponseEntity.ok(roleService.trouverParId(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RoleResponse> modifier(@PathVariable Long id, @Valid @RequestBody RoleRequest request) {
        return ResponseEntity.ok(roleService.modifier(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        roleService.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
