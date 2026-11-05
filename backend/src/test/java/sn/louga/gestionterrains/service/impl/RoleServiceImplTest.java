package sn.louga.gestionterrains.service.impl;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import sn.louga.gestionterrains.dto.request.RoleRequest;
import sn.louga.gestionterrains.entity.Role;
import sn.louga.gestionterrains.entity.Utilisateur;
import sn.louga.gestionterrains.exception.AccesRefuseException;
import sn.louga.gestionterrains.exception.BusinessException;
import sn.louga.gestionterrains.exception.NonAuthentifieException;
import sn.louga.gestionterrains.repository.RoleRepository;
import sn.louga.gestionterrains.repository.UtilisateurRepository;
import sn.louga.gestionterrains.service.interfaces.IJournalActiviteService;
import sn.louga.gestionterrains.service.interfaces.IUtilisateurCourantService;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RoleServiceImplTest {

    @Mock RoleRepository roleRepository;
    @Mock UtilisateurRepository utilisateurRepository;
    @Mock IUtilisateurCourantService utilisateurCourantService;
    @Mock IJournalActiviteService journalService;

    RoleServiceImpl service;
    Utilisateur admin;

    @BeforeEach
    void init() {
        service = new RoleServiceImpl(roleRepository, utilisateurRepository, utilisateurCourantService, journalService);
        admin = Utilisateur.builder().idUtilisateur(10L).build();
    }

    private RoleRequest requete(String nom) {
        RoleRequest r = new RoleRequest();
        r.setNomRole(nom);
        r.setDescription("desc");
        return r;
    }

    @Test
    void creer_refuseSiNonAdministrateur() {
        when(utilisateurCourantService.exigerAdministrateur()).thenThrow(new AccesRefuseException("Réservé"));

        assertThrows(AccesRefuseException.class, () -> service.creer(requete("AGENT")));
        verify(roleRepository, never()).save(any());
        verify(journalService, never()).enregistrer(anyString(), anyString(), anyLong());
    }

    @Test
    void creer_refuseSansUtilisateurCourant() {
        when(utilisateurCourantService.exigerAdministrateur()).thenThrow(new NonAuthentifieException("En-tête requis"));

        assertThrows(NonAuthentifieException.class, () -> service.creer(requete("AGENT")));
        verify(roleRepository, never()).save(any());
    }

    @Test
    void modifier_refuseSiNonAdministrateur() {
        when(utilisateurCourantService.exigerAdministrateur()).thenThrow(new AccesRefuseException("Réservé"));

        assertThrows(AccesRefuseException.class, () -> service.modifier(2L, requete("AGENT")));
        verify(roleRepository, never()).save(any());
    }

    @Test
    void supprimer_refuseSiNonAdministrateur() {
        when(utilisateurCourantService.exigerAdministrateur()).thenThrow(new AccesRefuseException("Réservé"));

        assertThrows(AccesRefuseException.class, () -> service.supprimer(2L));
        verify(roleRepository, never()).delete(any());
    }

    @Test
    void creer_autoriseSiAdministrateur_etJournalise() {
        when(utilisateurCourantService.exigerAdministrateur()).thenReturn(admin);
        when(roleRepository.existsByNomRole("AGENT")).thenReturn(false);
        when(roleRepository.save(any(Role.class))).thenAnswer(i -> i.getArgument(0));

        service.creer(requete("AGENT"));

        verify(journalService).enregistrer(eq("CREATION_ROLE"), anyString(), eq(10L));
    }

    @Test
    void creer_refuseUnNomDeRoleDejaUtilise() {
        when(utilisateurCourantService.exigerAdministrateur()).thenReturn(admin);
        when(roleRepository.existsByNomRole("AGENT")).thenReturn(true);

        assertThrows(BusinessException.class, () -> service.creer(requete("AGENT")));
        verify(roleRepository, never()).save(any());
    }

    @Test
    void modifier_autoriseSiAdministrateur_etJournalise() {
        Role role = Role.builder().idRole(2L).nomRole("AGENT").build();
        when(utilisateurCourantService.exigerAdministrateur()).thenReturn(admin);
        when(roleRepository.findById(2L)).thenReturn(Optional.of(role));
        when(roleRepository.save(any(Role.class))).thenAnswer(i -> i.getArgument(0));

        service.modifier(2L, requete("AGENT"));

        assertEquals("AGENT", role.getNomRole());
        verify(journalService).enregistrer(eq("MODIFICATION_ROLE"), anyString(), eq(10L));
    }

    @Test
    void supprimer_refuseSiLeRoleEstAttribue() {
        Role role = Role.builder().idRole(2L).nomRole("AGENT").build();
        when(utilisateurCourantService.exigerAdministrateur()).thenReturn(admin);
        when(roleRepository.findById(2L)).thenReturn(Optional.of(role));
        when(utilisateurRepository.existsByRoleIdRole(2L)).thenReturn(true);

        assertThrows(BusinessException.class, () -> service.supprimer(2L));
        verify(roleRepository, never()).delete(any());
    }
}

