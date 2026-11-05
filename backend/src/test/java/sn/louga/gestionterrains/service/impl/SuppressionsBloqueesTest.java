package sn.louga.gestionterrains.service.impl;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import sn.louga.gestionterrains.entity.Proprietaire;
import sn.louga.gestionterrains.entity.Terrain;
import sn.louga.gestionterrains.entity.Utilisateur;
import sn.louga.gestionterrains.exception.BusinessException;
import sn.louga.gestionterrains.exception.NonAuthentifieException;
import sn.louga.gestionterrains.repository.DocumentRepository;
import sn.louga.gestionterrains.repository.ProprietaireRepository;
import sn.louga.gestionterrains.repository.TerrainRepository;
import sn.louga.gestionterrains.repository.TransactionRepository;
import sn.louga.gestionterrains.service.interfaces.IJournalActiviteService;
import sn.louga.gestionterrains.service.interfaces.IUtilisateurCourantService;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SuppressionsBloqueesTest {

    @Mock ProprietaireRepository proprietaireRepository;
    @Mock TerrainRepository terrainRepository;
    @Mock TransactionRepository transactionRepository;
    @Mock DocumentRepository documentRepository;
    @Mock IUtilisateurCourantService utilisateurCourantService;
    @Mock IJournalActiviteService journalService;

    @Test
    void proprietaireAvecTerrains_suppressionRefusee() {
        when(utilisateurCourantService.exiger()).thenReturn(Utilisateur.builder().idUtilisateur(10L).build());
        when(proprietaireRepository.findById(1L)).thenReturn(Optional.of(Proprietaire.builder().idProprietaire(1L).build()));
        when(terrainRepository.existsByProprietaireIdProprietaire(1L)).thenReturn(true);
        ProprietaireServiceImpl service = new ProprietaireServiceImpl(proprietaireRepository, terrainRepository,
                transactionRepository, documentRepository, utilisateurCourantService, journalService);

        assertThrows(BusinessException.class, () -> service.supprimer(1L));
        verify(proprietaireRepository, never()).delete(any());
    }

    @Test
    void terrainAvecTransactions_suppressionRefusee() {
        when(utilisateurCourantService.exiger()).thenReturn(Utilisateur.builder().idUtilisateur(10L).build());
        when(terrainRepository.findById(5L)).thenReturn(Optional.of(Terrain.builder().idTerrain(5L).numeroParcelle("P-1").build()));
        when(transactionRepository.existsByTerrainIdTerrain(5L)).thenReturn(true);
        TerrainServiceImpl service = new TerrainServiceImpl(terrainRepository, proprietaireRepository,
                transactionRepository, documentRepository, utilisateurCourantService, journalService);

        assertThrows(BusinessException.class, () -> service.supprimer(5L));
        verify(terrainRepository, never()).delete(any());
    }

    @Test
    void ecritureSansUtilisateurCourant_estRefusee() {
        when(utilisateurCourantService.exiger()).thenThrow(new NonAuthentifieException("En-tête requis"));
        ProprietaireServiceImpl service = new ProprietaireServiceImpl(proprietaireRepository, terrainRepository,
                transactionRepository, documentRepository, utilisateurCourantService, journalService);

        assertThrows(NonAuthentifieException.class, () -> service.supprimer(1L));
        verify(proprietaireRepository, never()).delete(any());
    }
}

