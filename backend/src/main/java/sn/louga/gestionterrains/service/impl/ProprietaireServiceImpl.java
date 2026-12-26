package sn.louga.gestionterrains.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sn.louga.gestionterrains.dto.request.ProprietaireRequest;
import sn.louga.gestionterrains.dto.response.ProprietaireResponse;
import sn.louga.gestionterrains.entity.Proprietaire;
import sn.louga.gestionterrains.entity.Utilisateur;
import sn.louga.gestionterrains.exception.BusinessException;
import sn.louga.gestionterrains.exception.ResourceNotFoundException;
import sn.louga.gestionterrains.repository.DocumentRepository;
import sn.louga.gestionterrains.repository.ProprietaireRepository;
import sn.louga.gestionterrains.repository.TerrainRepository;
import sn.louga.gestionterrains.repository.TransactionRepository;
import sn.louga.gestionterrains.service.interfaces.IJournalActiviteService;
import sn.louga.gestionterrains.service.interfaces.IProprietaireService;
import sn.louga.gestionterrains.security.Roles;
import sn.louga.gestionterrains.service.interfaces.IUtilisateurCourantService;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ProprietaireServiceImpl implements IProprietaireService {

    private final ProprietaireRepository proprietaireRepository;
    private final TerrainRepository terrainRepository;
    private final TransactionRepository transactionRepository;
    private final DocumentRepository documentRepository;
    private final IUtilisateurCourantService utilisateurCourantService;
    private final IJournalActiviteService journalService;

    @Override
    public ProprietaireResponse creer(ProprietaireRequest request) {
        Utilisateur courant = utilisateurCourantService.exigerRole(Roles.AGENT_COMMUNAL);
        if (proprietaireRepository.existsByNumeroIdentite(request.getNumeroIdentite())) {
            throw new BusinessException("Un propriétaire avec le numéro d'identité '" + request.getNumeroIdentite() + "' existe déjà.");
        }
        Proprietaire proprietaire = Proprietaire.builder()
                .nom(request.getNom())
                .prenom(request.getPrenom())
                .numeroIdentite(request.getNumeroIdentite())
                .telephone(request.getTelephone())
                .adresse(request.getAdresse())
                .email(request.getEmail())
                .build();
        Proprietaire saved = proprietaireRepository.save(proprietaire);
        journalService.enregistrer("CREATION_PROPRIETAIRE",
                "Propriétaire créé : " + libelle(saved), courant.getIdUtilisateur());
        return toResponse(saved);
    }

    @Override
    public ProprietaireResponse modifier(Long id, ProprietaireRequest request) {
        Utilisateur courant = utilisateurCourantService.exigerRole(Roles.AGENT_COMMUNAL);
        Proprietaire p = proprietaireRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Proprietaire", id));
        if (!p.getNumeroIdentite().equals(request.getNumeroIdentite())
                && proprietaireRepository.existsByNumeroIdentite(request.getNumeroIdentite())) {
            throw new BusinessException("Un propriétaire avec le numéro d'identité '" + request.getNumeroIdentite() + "' existe déjà.");
        }
        p.setNom(request.getNom());
        p.setPrenom(request.getPrenom());
        p.setNumeroIdentite(request.getNumeroIdentite());
        p.setTelephone(request.getTelephone());
        p.setAdresse(request.getAdresse());
        p.setEmail(request.getEmail());
        Proprietaire saved = proprietaireRepository.save(p);
        journalService.enregistrer("MODIFICATION_PROPRIETAIRE",
                "Propriétaire modifié : " + libelle(saved), courant.getIdUtilisateur());
        return toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public ProprietaireResponse trouverParId(Long id) {
        utilisateurCourantService.exigerRole(Roles.AGENT_COMMUNAL);
        return toResponse(proprietaireRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Proprietaire", id)));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProprietaireResponse> listerTous() {
        utilisateurCourantService.exigerRole(Roles.AGENT_COMMUNAL);
        return proprietaireRepository.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public void supprimer(Long id) {
        Utilisateur courant = utilisateurCourantService.exigerRole(Roles.AGENT_COMMUNAL);
        Proprietaire p = proprietaireRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Proprietaire", id));
        if (terrainRepository.existsByProprietaireIdProprietaire(id)
                || transactionRepository.existsByProprietaireIdProprietaire(id)
                || documentRepository.existsByProprietaireIdProprietaire(id)) {
            throw new BusinessException("Suppression impossible : ce propriétaire est associé à des terrains, transactions ou documents.");
        }
        String libelle = libelle(p);
        proprietaireRepository.delete(p);
        journalService.enregistrer("SUPPRESSION_PROPRIETAIRE",
                "Propriétaire supprimé : " + libelle, courant.getIdUtilisateur());
    }

    private String libelle(Proprietaire p) {
        return p.getNom() + " " + p.getPrenom() + " (id " + p.getIdProprietaire()
                + ", identité " + p.getNumeroIdentite() + ")";
    }

    private ProprietaireResponse toResponse(Proprietaire p) {
        ProprietaireResponse r = new ProprietaireResponse();
        r.setIdProprietaire(p.getIdProprietaire());
        r.setNom(p.getNom());
        r.setPrenom(p.getPrenom());
        r.setNumeroIdentite(p.getNumeroIdentite());
        r.setTelephone(p.getTelephone());
        r.setAdresse(p.getAdresse());
        r.setEmail(p.getEmail());
        return r;
    }
}
