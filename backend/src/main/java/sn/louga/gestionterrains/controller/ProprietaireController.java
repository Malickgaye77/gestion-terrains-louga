package sn.louga.gestionterrains.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sn.louga.gestionterrains.dto.request.ProprietaireRequest;
import sn.louga.gestionterrains.dto.response.ProprietaireResponse;
import sn.louga.gestionterrains.service.interfaces.IProprietaireService;

import java.util.List;

@RestController
@RequestMapping("/api/proprietaires")
@RequiredArgsConstructor
public class ProprietaireController {

    private final IProprietaireService proprietaireService;

    @PostMapping
    public ResponseEntity<ProprietaireResponse> creer(@Valid @RequestBody ProprietaireRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(proprietaireService.creer(request));
    }

    @GetMapping
    public ResponseEntity<List<ProprietaireResponse>> listerTous() {
        return ResponseEntity.ok(proprietaireService.listerTous());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProprietaireResponse> trouverParId(@PathVariable Long id) {
        return ResponseEntity.ok(proprietaireService.trouverParId(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProprietaireResponse> modifier(@PathVariable Long id, @Valid @RequestBody ProprietaireRequest request) {
        return ResponseEntity.ok(proprietaireService.modifier(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        proprietaireService.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
