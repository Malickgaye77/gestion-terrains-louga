package sn.louga.gestionterrains.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sn.louga.gestionterrains.dto.request.TransactionRequest;
import sn.louga.gestionterrains.dto.response.TransactionResponse;
import sn.louga.gestionterrains.service.interfaces.ITransactionService;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final ITransactionService transactionService;

    @PostMapping
    public ResponseEntity<TransactionResponse> creer(@Valid @RequestBody TransactionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(transactionService.creer(request));
    }

    @GetMapping
    public ResponseEntity<List<TransactionResponse>> listerTous() {
        return ResponseEntity.ok(transactionService.listerTous());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TransactionResponse> trouverParId(@PathVariable Long id) {
        return ResponseEntity.ok(transactionService.trouverParId(id));
    }

    @GetMapping("/proprietaire/{idProprietaire}")
    public ResponseEntity<List<TransactionResponse>> listerParProprietaire(@PathVariable Long idProprietaire) {
        return ResponseEntity.ok(transactionService.listerParProprietaire(idProprietaire));
    }

    @GetMapping("/terrain/{idTerrain}")
    public ResponseEntity<List<TransactionResponse>> listerParTerrain(@PathVariable Long idTerrain) {
        return ResponseEntity.ok(transactionService.listerParTerrain(idTerrain));
    }

    @PatchMapping("/{id}/valider")
    public ResponseEntity<TransactionResponse> valider(@PathVariable Long id) {
        return ResponseEntity.ok(transactionService.valider(id));
    }

    @PatchMapping("/{id}/rejeter")
    public ResponseEntity<TransactionResponse> rejeter(@PathVariable Long id) {
        return ResponseEntity.ok(transactionService.rejeter(id));
    }
}
