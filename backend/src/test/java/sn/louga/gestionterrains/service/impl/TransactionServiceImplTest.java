package sn.louga.gestionterrains.service.impl;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import sn.louga.gestionterrains.dto.request.TransactionRequest;
import sn.louga.gestionterrains.entity.Proprietaire;
import sn.louga.gestionterrains.entity.Terrain;
import sn.louga.gestionterrains.entity.Transaction;
import sn.louga.gestionterrains.entity.Utilisateur;
import sn.louga.gestionterrains.enums.StatutJuridique;
import sn.louga.gestionterrains.enums.StatutTransaction;
import sn.louga.gestionterrains.enums.TypeTransaction;
import sn.louga.gestionterrains.exception.BusinessException;
import sn.louga.gestionterrains.repository.ProprietaireRepository;
import sn.louga.gestionterrains.repository.TerrainRepository;
import sn.louga.gestionterrains.repository.TransactionRepository;
import sn.louga.gestionterrains.service.interfaces.IJournalActiviteService;
import sn.louga.gestionterrains.service.interfaces.IUtilisateurCourantService;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TransactionServiceImplTest {

    @Mock TransactionRepository transactionRepository;
    @Mock ProprietaireRepository proprietaireRepository;
    @Mock TerrainRepository terrainRepository;
    @Mock IUtilisateurCourantService utilisateurCourantService;
    @Mock IJournalActiviteService journalService;

    TransactionServiceImpl service;
    Utilisateur courant;
    Proprietaire ancien;
    Proprietaire nouveau;
    Terrain terrain;

    @BeforeEach
    void init() {
        service = new TransactionServiceImpl(transactionRepository, proprietaireRepository, terrainRepository,
                utilisateurCourantService, journalService);
        courant = Utilisateur.builder().idUtilisateur(10L).email("admin@louga.sn").build();
        ancien = Proprietaire.builder().idProprietaire(1L).nom("Diop").prenom("Awa").build();
        nouveau = Proprietaire.builder().idProprietaire(2L).nom("Fall").prenom("Moussa").build();
        terrain = Terrain.builder().idTerrain(5L).numeroParcelle("P-001")
                .statutJuridique(StatutJuridique.TITRE_FONCIER).proprietaire(ancien).build();
        when(utilisateurCourantService.exiger()).thenReturn(courant);
    }

    private TransactionRequest requete(Long idProprietaire) {
        TransactionRequest r = new TransactionRequest();
        r.setTypeTransaction(TypeTransaction.VENTE);
        r.setIdProprietaire(idProprietaire);
        r.setIdTerrain(5L);
        return r;
    }

    private void stubCreation(Proprietaire beneficiaire) {
        when(proprietaireRepository.findById(beneficiaire.getIdProprietaire())).thenReturn(Optional.of(beneficiaire));
        when(terrainRepository.findById(5L)).thenReturn(Optional.of(terrain));
    }

    @Test
    void creer_refuseSiTerrainEnLitige() {
        terrain.setStatutJuridique(StatutJuridique.LITIGE);
        stubCreation(nouveau);
        assertThrows(BusinessException.class, () -> service.creer(requete(2L)));
        verify(transactionRepository, never()).save(any());
    }

    @Test
    void creer_refuseSiNouveauProprietaireEstLeProprietaireActuel() {
        stubCreation(ancien);
        assertThrows(BusinessException.class, () -> service.creer(requete(1L)));
        verify(transactionRepository, never()).save(any());
    }

    @Test
    void creer_refuseSiUneTransactionEstDejaEnCours() {
        stubCreation(nouveau);
        when(transactionRepository.existsByTerrainIdTerrainAndStatut(5L, StatutTransaction.EN_COURS)).thenReturn(true);
        assertThrows(BusinessException.class, () -> service.creer(requete(2L)));
        verify(transactionRepository, never()).save(any());
    }

    @Test
    void creer_accepteEtJournalise() {
        stubCreation(nouveau);
        when(transactionRepository.existsByTerrainIdTerrainAndStatut(5L, StatutTransaction.EN_COURS)).thenReturn(false);
        when(transactionRepository.save(any(Transaction.class))).thenAnswer(i -> i.getArgument(0));
        service.creer(requete(2L));
        verify(journalService).enregistrer(eq("CREATION_TRANSACTION"), anyString(), eq(10L));
        assertSame(ancien, terrain.getProprietaire(), "la création ne change pas encore le propriétaire");
    }

    @Test
    void valider_transfereLaProprieteEtConserveAncienProprietaireDansObservation() {
        Transaction transaction = Transaction.builder().idTransaction(7L).typeTransaction(TypeTransaction.DONATION)
                .statut(StatutTransaction.EN_COURS).proprietaire(nouveau).terrain(terrain).build();
        when(transactionRepository.findById(7L)).thenReturn(Optional.of(transaction));
        when(transactionRepository.save(any(Transaction.class))).thenAnswer(i -> i.getArgument(0));

        service.valider(7L);

        assertSame(nouveau, terrain.getProprietaire());
        assertEquals(StatutTransaction.VALIDEE, transaction.getStatut());
        assertTrue(transaction.getObservation().contains("Diop"));
        assertTrue(transaction.getObservation().contains("Fall"));
        verify(terrainRepository).save(terrain);
        verify(journalService).enregistrer(eq("VALIDATION_TRANSACTION"), anyString(), eq(10L));
    }

    @Test
    void valider_refuseSiLeTerrainEstDevenuEnLitige() {
        terrain.setStatutJuridique(StatutJuridique.LITIGE);
        Transaction transaction = Transaction.builder().idTransaction(7L).typeTransaction(TypeTransaction.VENTE)
                .statut(StatutTransaction.EN_COURS).proprietaire(nouveau).terrain(terrain).build();
        when(transactionRepository.findById(7L)).thenReturn(Optional.of(transaction));
        assertThrows(BusinessException.class, () -> service.valider(7L));
        assertSame(ancien, terrain.getProprietaire());
    }

    @Test
    void valider_refuseSiTransactionDejaTraitee() {
        Transaction transaction = Transaction.builder().idTransaction(7L).typeTransaction(TypeTransaction.VENTE)
                .statut(StatutTransaction.VALIDEE).proprietaire(nouveau).terrain(terrain).build();
        when(transactionRepository.findById(7L)).thenReturn(Optional.of(transaction));
        assertThrows(BusinessException.class, () -> service.valider(7L));
        verify(journalService, never()).enregistrer(anyString(), anyString(), any());
    }
}

