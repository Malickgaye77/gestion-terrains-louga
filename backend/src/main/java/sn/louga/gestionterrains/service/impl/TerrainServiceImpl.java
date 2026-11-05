package sn.louga.gestionterrains.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sn.louga.gestionterrains.dto.request.TerrainRequest;
import sn.louga.gestionterrains.dto.request.TerrainUpdateRequest;
import sn.louga.gestionterrains.dto.response.TerrainResponse;
import sn.louga.gestionterrains.entity.Proprietaire;
import sn.louga.gestionterrains.entity.Terrain;
import sn.louga.gestionterrains.entity.Utilisateur;
import sn.louga.gestionterrains.exception.BusinessException;
import sn.louga.gestionterrains.exception.ResourceNotFoundException;
import sn.louga.gestionterrains.repository.DocumentRepository;
import sn.louga.gestionterrains.repository.ProprietaireRepository;
import sn.louga.gestionterrains.repository.TerrainRepository;
import sn.louga.gestionterrains.repository.TransactionRepository;
import sn.louga.gestionterrains.service.interfaces.IJournalActiviteService;
import sn.louga.gestionterrains.service.interfaces.ITerrainService;
import sn.louga.gestionterrains.service.interfaces.IUtilisateurCourantService;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class TerrainServiceImpl implements ITerrainService {

    private final TerrainRepository terrainRepository;
    private final ProprietaireRepository proprietaireRepository;
    private final TransactionRepository transactionRepository;
    private final DocumentRepository documentRepository;
    private final IUtilisateurCourantService utilisateurCourantService;
    private final IJournalActiviteService journalService;

    @Override
    public TerrainResponse creer(TerrainRequest request) {
        Utilisateur courant = utilisateurCourantService.exiger();
        if (terrainRepository.existsByNumeroParcelle(request.getNumeroParcelle())) {
            throw new BusinessException("Un terrain avec le numéro de parcelle '" + request.getNumeroParcelle() + "' existe déjà.");
        }
        Proprietaire proprietaire = proprietaireRepository.findById(request.getIdProprietaire())
                .orElseThrow(() -> new ResourceNotFoundException("Proprietaire", request.getIdProprietaire()));
        Terrain terrain = Terrain.builder()
                .numeroParcelle(request.getNumeroParcelle())
                .superficie(request.getSuperficie())
                .localisation(request.getLocalisation())
                .typeTerrain(request.getTypeTerrain())
                .statutJuridique(request.getStatutJuridique())
                .observation(request.getObservation())
                .proprietaire(proprietaire)
                .build();
        Terrain saved = terrainRepository.save(terrain);
        journalService.enregistrer("CREATION_TERRAIN",
                "Terrain créé : parcelle " + saved.getNumeroParcelle() + " (id " + saved.getIdTerrain()
                        + "), propriétaire id " + proprietaire.getIdProprietaire(),
                courant.getIdUtilisateur());
        return toResponse(saved);
    }

    @Override
    public TerrainResponse modifier(Long id, TerrainUpdateRequest request) {
        Utilisateur courant = utilisateurCourantService.exiger();
        Terrain terrain = terrainRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Terrain", id));
        String ancienNumero = terrain.getNumeroParcelle();
        if (!ancienNumero.equals(request.getNumeroParcelle())
                && terrainRepository.existsByNumeroParcelle(request.getNumeroParcelle())) {
            throw new BusinessException("Un terrain avec le numéro de parcelle '" + request.getNumeroParcelle() + "' existe déjà.");
        }
        terrain.setNumeroParcelle(request.getNumeroParcelle());
        terrain.setSuperficie(request.getSuperficie());
        terrain.setLocalisation(request.getLocalisation());
        terrain.setTypeTerrain(request.getTypeTerrain());
        terrain.setStatutJuridique(request.getStatutJuridique());
        terrain.setObservation(request.getObservation());
        Terrain saved = terrainRepository.save(terrain);
        String description = "Terrain modifié : id " + saved.getIdTerrain() + ", parcelle " + saved.getNumeroParcelle();
        if (!ancienNumero.equals(saved.getNumeroParcelle())) {
            description += " (ancien numéro de parcelle : " + ancienNumero + ")";
        }
        journalService.enregistrer("MODIFICATION_TERRAIN", description, courant.getIdUtilisateur());
        return toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public TerrainResponse trouverParId(Long id) {
        return toResponse(terrainRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Terrain", id)));
    }

    @Override
    @Transactional(readOnly = true)
    public TerrainResponse trouverParNumeroParcelle(String numeroParcelle) {
        return toResponse(terrainRepository.findByNumeroParcelle(numeroParcelle)
                .orElseThrow(() -> new ResourceNotFoundException("Terrain avec la parcelle " + numeroParcelle + " introuvable.")));
    }

    @Override
    @Transactional(readOnly = true)
    public List<TerrainResponse> listerTous() {
        return terrainRepository.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<TerrainResponse> listerParProprietaire(Long idProprietaire) {
        return terrainRepository.findByProprietaireIdProprietaire(idProprietaire)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public void supprimer(Long id) {
        Utilisateur courant = utilisateurCourantService.exiger();
        Terrain terrain = terrainRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Terrain", id));
        if (transactionRepository.existsByTerrainIdTerrain(id) || documentRepository.existsByTerrainIdTerrain(id)) {
            throw new BusinessException("Suppression impossible : ce terrain est associé à des transactions ou documents.");
        }
        String numero = terrain.getNumeroParcelle();
        terrainRepository.delete(terrain);
        journalService.enregistrer("SUPPRESSION_TERRAIN",
                "Terrain supprimé : parcelle " + numero + " (id " + id + ")", courant.getIdUtilisateur());
    }

    private TerrainResponse toResponse(Terrain t) {
        TerrainResponse r = new TerrainResponse();
        r.setIdTerrain(t.getIdTerrain());
        r.setNumeroParcelle(t.getNumeroParcelle());
        r.setSuperficie(t.getSuperficie());
        r.setLocalisation(t.getLocalisation());
        r.setTypeTerrain(t.getTypeTerrain());
        r.setStatutJuridique(t.getStatutJuridique());
        r.setDateEnregistrement(t.getDateEnregistrement());
        r.setObservation(t.getObservation());
        if (t.getProprietaire() != null) {
            r.setIdProprietaire(t.getProprietaire().getIdProprietaire());
            r.setNomProprietaire(t.getProprietaire().getNom());
            r.setPrenomProprietaire(t.getProprietaire().getPrenom());
        }
        return r;
    }
}
