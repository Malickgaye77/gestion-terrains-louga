package sn.louga.gestionterrains.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sn.louga.gestionterrains.dto.request.DocumentRequest;
import sn.louga.gestionterrains.dto.response.DocumentResponse;
import sn.louga.gestionterrains.service.interfaces.IDocumentService;

import java.util.List;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final IDocumentService documentService;

    @PostMapping
    public ResponseEntity<DocumentResponse> creer(@Valid @RequestBody DocumentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(documentService.creer(request));
    }

    @GetMapping
    public ResponseEntity<List<DocumentResponse>> listerTous() {
        return ResponseEntity.ok(documentService.listerTous());
    }

    @GetMapping("/{id}")
    public ResponseEntity<DocumentResponse> trouverParId(@PathVariable Long id) {
        return ResponseEntity.ok(documentService.trouverParId(id));
    }

    @GetMapping("/terrain/{idTerrain}")
    public ResponseEntity<List<DocumentResponse>> listerParTerrain(@PathVariable Long idTerrain) {
        return ResponseEntity.ok(documentService.listerParTerrain(idTerrain));
    }

    @GetMapping("/proprietaire/{idProprietaire}")
    public ResponseEntity<List<DocumentResponse>> listerParProprietaire(@PathVariable Long idProprietaire) {
        return ResponseEntity.ok(documentService.listerParProprietaire(idProprietaire));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        documentService.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
