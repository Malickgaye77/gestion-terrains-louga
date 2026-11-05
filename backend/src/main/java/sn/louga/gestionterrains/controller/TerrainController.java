package sn.louga.gestionterrains.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sn.louga.gestionterrains.dto.request.TerrainRequest;
import sn.louga.gestionterrains.dto.request.TerrainUpdateRequest;
import sn.louga.gestionterrains.dto.response.TerrainResponse;
import sn.louga.gestionterrains.service.interfaces.ITerrainService;

import java.util.List;

@RestController
@RequestMapping("/api/terrains")
@RequiredArgsConstructor
public class TerrainController {

    private final ITerrainService terrainService;

    @PostMapping
    public ResponseEntity<TerrainResponse> creer(@Valid @RequestBody TerrainRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(terrainService.creer(request));
    }

    @GetMapping
    public ResponseEntity<List<TerrainResponse>> listerTous() {
        return ResponseEntity.ok(terrainService.listerTous());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TerrainResponse> trouverParId(@PathVariable Long id) {
        return ResponseEntity.ok(terrainService.trouverParId(id));
    }

    @GetMapping("/parcelle/{numeroParcelle}")
    public ResponseEntity<TerrainResponse> trouverParParcelle(@PathVariable String numeroParcelle) {
        return ResponseEntity.ok(terrainService.trouverParNumeroParcelle(numeroParcelle));
    }

    @GetMapping("/proprietaire/{idProprietaire}")
    public ResponseEntity<List<TerrainResponse>> listerParProprietaire(@PathVariable Long idProprietaire) {
        return ResponseEntity.ok(terrainService.listerParProprietaire(idProprietaire));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TerrainResponse> modifier(@PathVariable Long id, @Valid @RequestBody TerrainUpdateRequest request) {
        return ResponseEntity.ok(terrainService.modifier(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        terrainService.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
