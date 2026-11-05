package sn.louga.gestionterrains.service.impl;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;
import sn.louga.gestionterrains.entity.Document;
import sn.louga.gestionterrains.entity.Role;
import sn.louga.gestionterrains.entity.Terrain;
import sn.louga.gestionterrains.entity.Utilisateur;
import sn.louga.gestionterrains.enums.TypeDocument;
import sn.louga.gestionterrains.exception.AccesRefuseException;
import sn.louga.gestionterrains.repository.DocumentRepository;
import sn.louga.gestionterrains.repository.ProprietaireRepository;
import sn.louga.gestionterrains.repository.TerrainRepository;
import sn.louga.gestionterrains.service.interfaces.IJournalActiviteService;
import sn.louga.gestionterrains.service.interfaces.IUtilisateurCourantService;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DocumentServiceImplTest {

    @Mock DocumentRepository documentRepository;
    @Mock TerrainRepository terrainRepository;
    @Mock ProprietaireRepository proprietaireRepository;
    @Mock IUtilisateurCourantService utilisateurCourantService;
    @Mock IJournalActiviteService journalService;

    DocumentServiceImpl service;
    Utilisateur courant;

    @BeforeEach
    void init() {
        service = new DocumentServiceImpl(documentRepository, terrainRepository, proprietaireRepository,
                utilisateurCourantService, journalService);
        courant = Utilisateur.builder().idUtilisateur(10L).email("u@louga.sn")
                .role(Role.builder().nomRole("ROLE_TEST").build()).build();
        when(utilisateurCourantService.exiger()).thenReturn(courant);
    }

    @Test
    void supprimer_refuseTantQueLeRoleAutoriseNEstPasConfigure() {
        ReflectionTestUtils.setField(service, "roleSuppression", "");
        assertThrows(AccesRefuseException.class, () -> service.supprimer(1L));
        verify(documentRepository, never()).delete(any());
    }

    @Test
    void supprimer_refuseSiMauvaisRole() {
        ReflectionTestUtils.setField(service, "roleSuppression", "AUTRE_ROLE");
        assertThrows(AccesRefuseException.class, () -> service.supprimer(1L));
        verify(documentRepository, never()).delete(any());
    }

    @Test
    void supprimer_refuseSiUtilisateurSansRole() {
        ReflectionTestUtils.setField(service, "roleSuppression", "ROLE_TEST");
        courant.setRole(null);
        assertThrows(AccesRefuseException.class, () -> service.supprimer(1L));
    }

    @Test
    void supprimer_autoriseEtJournaliseAvecLeBonRole() {
        ReflectionTestUtils.setField(service, "roleSuppression", "role_test");
        Document document = Document.builder().idDocument(1L).nomDocument("Titre").typeDocument(TypeDocument.TITRE_FONCIER)
                .terrain(Terrain.builder().numeroParcelle("P-001").build()).build();
        when(documentRepository.findById(1L)).thenReturn(Optional.of(document));

        service.supprimer(1L);

        verify(documentRepository).delete(document);
        verify(journalService).enregistrer(eq("SUPPRESSION_DOCUMENT"), anyString(), eq(10L));
    }
}

