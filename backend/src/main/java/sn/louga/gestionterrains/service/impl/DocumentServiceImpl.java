package sn.louga.gestionterrains.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sn.louga.gestionterrains.dto.request.DocumentRequest;
import sn.louga.gestionterrains.dto.response.DocumentResponse;
import sn.louga.gestionterrains.entity.Document;
import sn.louga.gestionterrains.entity.Proprietaire;
import sn.louga.gestionterrains.entity.Terrain;
import sn.louga.gestionterrains.entity.Utilisateur;
import sn.louga.gestionterrains.exception.AccesRefuseException;
import sn.louga.gestionterrains.exception.ResourceNotFoundException;
import sn.louga.gestionterrains.repository.DocumentRepository;
import sn.louga.gestionterrains.repository.ProprietaireRepository;
import sn.louga.gestionterrains.repository.TerrainRepository;
import sn.louga.gestionterrains.service.interfaces.IDocumentService;
import sn.louga.gestionterrains.service.interfaces.IJournalActiviteService;
import sn.louga.gestionterrains.service.interfaces.IUtilisateurCourantService;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class DocumentServiceImpl implements IDocumentService {

    private final DocumentRepository documentRepository;
    private final TerrainRepository terrainRepository;
    private final ProprietaireRepository proprietaireRepository;
    private final IUtilisateurCourantService utilisateurCourantService;
    private final IJournalActiviteService journalService;

    /** Valeur de Role.nomRole autorisée à supprimer un document (propriété app.document.role-suppression). */
    @Value("${app.document.role-suppression:}")
    private String roleSuppression;

    @Override
    public DocumentResponse creer(DocumentRequest request) {
        Utilisateur courant = utilisateurCourantService.exiger();
        Terrain terrain = terrainRepository.findById(request.getIdTerrain())
                .orElseThrow(() -> new ResourceNotFoundException("Terrain", request.getIdTerrain()));
        Proprietaire proprietaire = proprietaireRepository.findById(request.getIdProprietaire())
                .orElseThrow(() -> new ResourceNotFoundException("Proprietaire", request.getIdProprietaire()));
        Document document = Document.builder()
                .nomDocument(request.getNomDocument())
                .typeDocument(request.getTypeDocument())
                .cheminFichier(request.getCheminFichier())
                .description(request.getDescription())
                .terrain(terrain)
                .proprietaire(proprietaire)
                .build();
        Document saved = documentRepository.save(document);
        journalService.enregistrer("CREATION_DOCUMENT",
                "Document créé : " + saved.getNomDocument() + " (id " + saved.getIdDocument() + ", type "
                        + saved.getTypeDocument() + ") pour la parcelle " + terrain.getNumeroParcelle()
                        + " et le propriétaire id " + proprietaire.getIdProprietaire(),
                courant.getIdUtilisateur());
        return toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public DocumentResponse trouverParId(Long id) {
        return toResponse(documentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Document", id)));
    }

    @Override
    @Transactional(readOnly = true)
    public List<DocumentResponse> listerTous() {
        return documentRepository.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<DocumentResponse> listerParTerrain(Long idTerrain) {
        return documentRepository.findByTerrainIdTerrain(idTerrain)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<DocumentResponse> listerParProprietaire(Long idProprietaire) {
        return documentRepository.findByProprietaireIdProprietaire(idProprietaire)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public void supprimer(Long id) {
        Utilisateur courant = utilisateurCourantService.exiger();
        verifierDroitSuppression(courant);
        Document document = documentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Document", id));
        String description = "Document supprimé : " + document.getNomDocument() + " (id " + id + ", type "
                + document.getTypeDocument() + ") de la parcelle " + document.getTerrain().getNumeroParcelle();
        documentRepository.delete(document);
        journalService.enregistrer("SUPPRESSION_DOCUMENT", description, courant.getIdUtilisateur());
    }

    private void verifierDroitSuppression(Utilisateur utilisateur) {
        if (roleSuppression == null || roleSuppression.isBlank()) {
            throw new AccesRefuseException("Suppression de document impossible : le rôle autorisé n'est pas configuré (app.document.role-suppression).");
        }
        if (utilisateur.getRole() == null || !roleSuppression.trim().equalsIgnoreCase(utilisateur.getRole().getNomRole())) {
            throw new AccesRefuseException("Vous n'êtes pas autorisé à supprimer un document.");
        }
    }

    private DocumentResponse toResponse(Document d) {
        DocumentResponse r = new DocumentResponse();
        r.setIdDocument(d.getIdDocument());
        r.setNomDocument(d.getNomDocument());
        r.setTypeDocument(d.getTypeDocument());
        r.setDateAjout(d.getDateAjout());
        r.setCheminFichier(d.getCheminFichier());
        r.setDescription(d.getDescription());
        if (d.getTerrain() != null) {
            r.setIdTerrain(d.getTerrain().getIdTerrain());
            r.setNumeroParcelle(d.getTerrain().getNumeroParcelle());
        }
        if (d.getProprietaire() != null) {
            r.setIdProprietaire(d.getProprietaire().getIdProprietaire());
            r.setNomProprietaire(d.getProprietaire().getNom());
        }
        return r;
    }
}
