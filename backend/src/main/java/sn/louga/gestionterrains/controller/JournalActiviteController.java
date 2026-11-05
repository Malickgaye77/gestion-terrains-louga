package sn.louga.gestionterrains.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sn.louga.gestionterrains.dto.response.JournalActiviteResponse;
import sn.louga.gestionterrains.service.interfaces.IJournalActiviteService;

import java.util.List;

@RestController
@RequestMapping("/api/journal")
@RequiredArgsConstructor
public class JournalActiviteController {

    private final IJournalActiviteService journalService;

    @GetMapping
    public ResponseEntity<List<JournalActiviteResponse>> listerTous() {
        return ResponseEntity.ok(journalService.listerTous());
    }

    @GetMapping("/utilisateur/{idUtilisateur}")
    public ResponseEntity<List<JournalActiviteResponse>> listerParUtilisateur(@PathVariable Long idUtilisateur) {
        return ResponseEntity.ok(journalService.listerParUtilisateur(idUtilisateur));
    }
}
