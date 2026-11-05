package sn.louga.gestionterrains.service.impl;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import sn.louga.gestionterrains.entity.Role;
import sn.louga.gestionterrains.entity.Utilisateur;
import sn.louga.gestionterrains.enums.StatutCompte;
import sn.louga.gestionterrains.exception.AccesRefuseException;
import sn.louga.gestionterrains.exception.NonAuthentifieException;
import sn.louga.gestionterrains.repository.UtilisateurRepository;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UtilisateurCourantServiceImplTest {

    @Mock UtilisateurRepository utilisateurRepository;

    UtilisateurCourantServiceImpl service;
    MockHttpServletRequest request;

    @BeforeEach
    void init() {
        service = new UtilisateurCourantServiceImpl(utilisateurRepository);
        ReflectionTestUtils.setField(service, "roleAdministrateur", "ADMINISTRATEUR");
        request = new MockHttpServletRequest();
        RequestContextHolder.setRequestAttributes(new ServletRequestAttributes(request));
    }

    @AfterEach
    void nettoyer() {
        RequestContextHolder.resetRequestAttributes();
    }

    private Utilisateur utilisateur(Long id, String nomRole, StatutCompte statut) {
        Role role = nomRole == null ? null : Role.builder().idRole(1L).nomRole(nomRole).build();
        return Utilisateur.builder().idUtilisateur(id).statutCompte(statut).role(role).build();
    }

    @Test
    void exigerAdministrateur_accepteLeRoleAdministrateur_sansTenirCompteDeLaCasse() {
        request.addHeader("X-Utilisateur-Id", "1");
        Utilisateur u = utilisateur(1L, "administrateur", StatutCompte.ACTIF);
        when(utilisateurRepository.findById(1L)).thenReturn(Optional.of(u));

        assertSame(u, service.exigerAdministrateur());
    }

    @Test
    void exigerAdministrateur_refuseUnAutreRole() {
        request.addHeader("X-Utilisateur-Id", "2");
        when(utilisateurRepository.findById(2L)).thenReturn(Optional.of(utilisateur(2L, "AGENT", StatutCompte.ACTIF)));

        assertThrows(AccesRefuseException.class, () -> service.exigerAdministrateur());
    }

    @Test
    void exigerAdministrateur_refuseUnUtilisateurSansRole() {
        request.addHeader("X-Utilisateur-Id", "2");
        when(utilisateurRepository.findById(2L)).thenReturn(Optional.of(utilisateur(2L, null, StatutCompte.ACTIF)));

        assertThrows(AccesRefuseException.class, () -> service.exigerAdministrateur());
    }

    @Test
    void exigerAdministrateur_refuseSansEnTete() {
        assertThrows(NonAuthentifieException.class, () -> service.exigerAdministrateur());
    }

    @Test
    void exigerAdministrateur_refuseUnCompteInactif() {
        request.addHeader("X-Utilisateur-Id", "1");
        when(utilisateurRepository.findById(1L)).thenReturn(Optional.of(utilisateur(1L, "ADMINISTRATEUR", StatutCompte.INACTIF)));

        assertThrows(NonAuthentifieException.class, () -> service.exigerAdministrateur());
    }

    @Test
    void exigerAdministrateur_refuseSiLeRoleAdministrateurNEstPasConfigure() {
        ReflectionTestUtils.setField(service, "roleAdministrateur", "");
        request.addHeader("X-Utilisateur-Id", "1");
        when(utilisateurRepository.findById(1L)).thenReturn(Optional.of(utilisateur(1L, "ADMINISTRATEUR", StatutCompte.ACTIF)));

        assertThrows(AccesRefuseException.class, () -> service.exigerAdministrateur());
    }
}

