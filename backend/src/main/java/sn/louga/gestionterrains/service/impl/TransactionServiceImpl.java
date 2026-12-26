package sn.louga.gestionterrains.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sn.louga.gestionterrains.dto.request.TransactionRequest;
import sn.louga.gestionterrains.dto.response.TransactionResponse;
import sn.louga.gestionterrains.entity.Proprietaire;
import sn.louga.gestionterrains.entity.Terrain;
import sn.louga.gestionterrains.entity.Transaction;
import sn.louga.gestionterrains.entity.Utilisateur;
import sn.louga.gestionterrains.enums.StatutJuridique;
import sn.louga.gestionterrains.enums.StatutTransaction;
import sn.louga.gestionterrains.exception.BusinessException;
import sn.louga.gestionterrains.exception.ResourceNotFoundException;
import sn.louga.gestionterrains.repository.ProprietaireRepository;
import sn.louga.gestionterrains.repository.TerrainRepository;
import sn.louga.gestionterrains.repository.TransactionRepository;
import sn.louga.gestionterrains.service.interfaces.IJournalActiviteService;
import sn.louga.gestionterrains.service.interfaces.ITransactionService;
import sn.louga.gestionterrains.security.Roles;
import sn.louga.gestionterrains.service.interfaces.IUtilisateurCourantService;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class TransactionServiceImpl implements ITransactionService {

    private final TransactionRepository transactionRepository;
    private final ProprietaireRepository proprietaireRepository;
    private final TerrainRepository terrainRepository;
    private final IUtilisateurCourantService utilisateurCourantService;
    private final IJournalActiviteService journalService;

    @Override
    public TransactionResponse creer(TransactionRequest request) {
        Utilisateur courant = utilisateurCourantService.exigerRole(Roles.AGENT_COMMUNAL);
        Proprietaire nouveauProprietaire = proprietaireRepository.findById(request.getIdProprietaire())
                .orElseThrow(() -> new ResourceNotFoundException("Proprietaire", request.getIdProprietaire()));
        Terrain terrain = terrainRepository.findById(request.getIdTerrain())
                .orElseThrow(() -> new ResourceNotFoundException("Terrain", request.getIdTerrain()));
        verifierRegles(terrain, nouveauProprietaire);
        if (transactionRepository.existsByTerrainIdTerrainAndStatut(terrain.getIdTerrain(), StatutTransaction.EN_COURS)) {
            throw new BusinessException("Une transaction est déjà en cours sur ce terrain.");
        }
        Transaction transaction = Transaction.builder()
                .typeTransaction(request.getTypeTransaction())
                .statut(StatutTransaction.EN_COURS)
                .observation(request.getObservation())
                .proprietaire(nouveauProprietaire)
                .terrain(terrain)
                .build();
        Transaction saved = transactionRepository.save(transaction);
        journalService.enregistrer("CREATION_TRANSACTION",
                "Transaction " + saved.getTypeTransaction() + " créée (id " + saved.getIdTransaction()
                        + ") sur la parcelle " + terrain.getNumeroParcelle()
                        + " au profit du propriétaire id " + nouveauProprietaire.getIdProprietaire(),
                courant.getIdUtilisateur());
        return toResponse(saved);
    }

    @Override
    public TransactionResponse valider(Long id) {
        Utilisateur courant = utilisateurCourantService.exigerRole(Roles.RESPONSABLE);
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", id));
        verifierEnCours(transaction);
        Terrain terrain = transaction.getTerrain();
        Proprietaire nouveau = transaction.getProprietaire();
        verifierRegles(terrain, nouveau);

        Proprietaire ancien = terrain.getProprietaire();
        String note = "Transfert : ancien propriétaire " + ancien.getNom() + " " + ancien.getPrenom()
                + " (id " + ancien.getIdProprietaire() + ") -> nouveau propriétaire "
                + nouveau.getNom() + " " + nouveau.getPrenom() + " (id " + nouveau.getIdProprietaire() + ")";
        String observation = transaction.getObservation();
        transaction.setObservation(observation == null || observation.isBlank() ? note : observation + "\n" + note);
        terrain.setProprietaire(nouveau);
        terrainRepository.save(terrain);
        transaction.setStatut(StatutTransaction.VALIDEE);
        Transaction saved = transactionRepository.save(transaction);
        journalService.enregistrer("VALIDATION_TRANSACTION",
                "Transaction " + saved.getTypeTransaction() + " validée (id " + saved.getIdTransaction()
                        + ") sur la parcelle " + terrain.getNumeroParcelle() + ". " + note,
                courant.getIdUtilisateur());
        return toResponse(saved);
    }

    @Override
    public TransactionResponse rejeter(Long id) {
        Utilisateur courant = utilisateurCourantService.exigerRole(Roles.RESPONSABLE);
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", id));
        verifierEnCours(transaction);
        transaction.setStatut(StatutTransaction.REJETEE);
        Transaction saved = transactionRepository.save(transaction);
        journalService.enregistrer("REJET_TRANSACTION",
                "Transaction " + saved.getTypeTransaction() + " rejetée (id " + saved.getIdTransaction()
                        + ") sur la parcelle " + saved.getTerrain().getNumeroParcelle(),
                courant.getIdUtilisateur());
        return toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public TransactionResponse trouverParId(Long id) {
        utilisateurCourantService.exigerRole(Roles.AGENT_COMMUNAL, Roles.RESPONSABLE);
        return toResponse(transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", id)));
    }

    @Override
    @Transactional(readOnly = true)
    public List<TransactionResponse> listerTous() {
        utilisateurCourantService.exigerRole(Roles.AGENT_COMMUNAL, Roles.RESPONSABLE);
        return transactionRepository.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<TransactionResponse> listerParProprietaire(Long idProprietaire) {
        utilisateurCourantService.exigerRole(Roles.AGENT_COMMUNAL, Roles.RESPONSABLE);
        return transactionRepository.findByProprietaireIdProprietaire(idProprietaire)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<TransactionResponse> listerParTerrain(Long idTerrain) {
        utilisateurCourantService.exigerRole(Roles.AGENT_COMMUNAL, Roles.RESPONSABLE);
        return transactionRepository.findByTerrainIdTerrain(idTerrain)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    /** Règles communes à tous les types de transaction (VENTE, CESSION, MUTATION, DONATION, HERITAGE). */
    private void verifierRegles(Terrain terrain, Proprietaire nouveauProprietaire) {
        if (terrain.getStatutJuridique() == StatutJuridique.LITIGE) {
            throw new BusinessException("Transaction impossible : le terrain est en litige.");
        }
        if (terrain.getProprietaire().getIdProprietaire().equals(nouveauProprietaire.getIdProprietaire())) {
            throw new BusinessException("Transaction impossible : le nouveau propriétaire est déjà le propriétaire actuel du terrain.");
        }
    }

    private void verifierEnCours(Transaction transaction) {
        if (transaction.getStatut() != StatutTransaction.EN_COURS) {
            throw new BusinessException("Seule une transaction EN_COURS peut être validée ou rejetée (statut actuel : " + transaction.getStatut() + ").");
        }
    }

    private TransactionResponse toResponse(Transaction t) {
        TransactionResponse r = new TransactionResponse();
        r.setIdTransaction(t.getIdTransaction());
        r.setTypeTransaction(t.getTypeTransaction());
        r.setDateTransaction(t.getDateTransaction());
        r.setStatut(t.getStatut());
        r.setObservation(t.getObservation());
        if (t.getProprietaire() != null) {
            r.setIdProprietaire(t.getProprietaire().getIdProprietaire());
            r.setNomProprietaire(t.getProprietaire().getNom());
            r.setPrenomProprietaire(t.getProprietaire().getPrenom());
        }
        if (t.getTerrain() != null) {
            r.setIdTerrain(t.getTerrain().getIdTerrain());
            r.setNumeroParcelle(t.getTerrain().getNumeroParcelle());
        }
        return r;
    }
}
