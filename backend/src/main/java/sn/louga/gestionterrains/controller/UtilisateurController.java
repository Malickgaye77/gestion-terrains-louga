package sn.louga.gestionterrains.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sn.louga.gestionterrains.dto.request.UtilisateurRequest;
import sn.louga.gestionterrains.dto.response.UtilisateurResponse;
import sn.louga.gestionterrains.service.interfaces.IUtilisateurService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/utilisateurs")
@RequiredArgsConstructor
public class UtilisateurController {

    private final IUtilisateurService utilisateurService;

    @PostMapping("/inscrire")
    public ResponseEntity<UtilisateurResponse> inscrire(@Valid @RequestBody UtilisateurRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(utilisateurService.inscrire(request));
    }

    @PostMapping("/authentifier")
    public ResponseEntity<UtilisateurResponse> authentifier(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String motDePasse = credentials.get("motDePasse");
        return ResponseEntity.ok(utilisateurService.authentifier(email, motDePasse));
    }

    @GetMapping
    public ResponseEntity<List<UtilisateurResponse>> listerTous() {
        return ResponseEntity.ok(utilisateurService.listerTous());
    }

    @GetMapping("/{id}")
    public ResponseEntity<UtilisateurResponse> trouverParId(@PathVariable Long id) {
        return ResponseEntity.ok(utilisateurService.trouverParId(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<UtilisateurResponse> modifier(@PathVariable Long id, @Valid @RequestBody UtilisateurRequest request) {
        return ResponseEntity.ok(utilisateurService.modifier(id, request));
    }

    @PatchMapping("/{id}/activer")
    public ResponseEntity<UtilisateurResponse> activer(@PathVariable Long id) {
        return ResponseEntity.ok(utilisateurService.activer(id));
    }

    @PatchMapping("/{id}/desactiver")
    public ResponseEntity<UtilisateurResponse> desactiver(@PathVariable Long id) {
        return ResponseEntity.ok(utilisateurService.desactiver(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        utilisateurService.supprimer(id);
        return ResponseEntity.noContent().build();
    }
    @PatchMapping("/{idUtilisateur}/role/{idRole}")
    public ResponseEntity<UtilisateurResponse> attribuerRole(
            @PathVariable Long idUtilisateur,
            @PathVariable Long idRole) {

        return ResponseEntity.ok(
                utilisateurService.attribuerRole(idUtilisateur, idRole)
        );
    }
}
