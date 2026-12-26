package sn.louga.gestionterrains.service.impl;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import sn.louga.gestionterrains.dto.request.UtilisateurRequest;
import sn.louga.gestionterrains.entity.Role;
import sn.louga.gestionterrains.entity.Utilisateur;
import sn.louga.gestionterrains.enums.StatutCompte;
import sn.louga.gestionterrains.exception.AccesRefuseException;
import sn.louga.gestionterrains.exception.BusinessException;
import sn.louga.gestionterrains.exception.NonAuthentifieException;
import sn.louga.gestionterrains.repository.JournalActiviteRepository;
import sn.louga.gestionterrains.repository.RoleRepository;
import sn.louga.gestionterrains.repository.UtilisateurRepository;
import sn.louga.gestionterrains.security.JwtService;
import sn.louga.gestionterrains.service.interfaces.IJournalActiviteService;
import sn.louga.gestionterrains.service.interfaces.IUtilisateurCourantService;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UtilisateurServiceImplTest {

    @Mock UtilisateurRepository utilisateurRepository;
    @Mock RoleRepository roleRepository;
    @Mock JournalActiviteRepository journalRepository;
    @Mock IUtilisateurCourantService utilisateurCourantService;
    @Mock IJournalActiviteService journalService;

    PasswordEncoder encoder = new BCryptPasswordEncoder();
    UtilisateurServiceImpl service;

    Utilisateur admin;
    @Mock
    JwtService jwtService;
    @BeforeEach
    void init() {
        service = new UtilisateurServiceImpl(utilisateurRepository, roleRepository, journalRepository,
                encoder, utilisateurCourantService, journalService, jwtService);
        admin = Utilisateur.builder().idUtilisateur(10L).email("admin@louga.sn")
                .role(Role.builder().idRole(1L).nomRole("ADMINISTRATEUR").build()).build();
    }

    private UtilisateurRequest requete() {
        UtilisateurRequest r = new UtilisateurRequest();
        r.setNom("Ndiaye");
        r.setPrenom("Fatou");
        r.setEmail("fatou@louga.sn");
        r.setMotDePasse("secret123");
        return r;
    }

    // ---------- Inscription ----------

    @Test
    void inscrire_premierUtilisateur_anonymeAutorise_hacheLeMotDePasseSansRoleNiJournal() {
        when(utilisateurRepository.count()).thenReturn(0L);
        when(utilisateurRepository.existsByEmail("fatou@louga.sn")).thenReturn(false);
        when(utilisateurRepository.save(any(Utilisateur.class))).thenAnswer(i -> i.getArgument(0));

        service.inscrire(requete());

        ArgumentCaptor<Utilisateur> captor = ArgumentCaptor.forClass(Utilisateur.class);
        verify(utilisateurRepository).save(captor.capture());
        Utilisateur cree = captor.getValue();
        assertNotEquals("secret123", cree.getMotDePasse());
        assertTrue(cree.getMotDePasse().startsWith("$2"), "hash BCrypt attendu");
        assertTrue(encoder.matches("secret123", cree.getMotDePasse()));
        assertNull(cree.getRole(), "le premier compte est créé sans rôle");
        verify(utilisateurCourantService, never()).exigerAdministrateur();
        verify(journalService, never()).enregistrer(anyString(), anyString(), anyLong());
    }

    @Test
    void inscrire_refuseeSiAnonymeApresLePremierCompte() {
        when(utilisateurRepository.count()).thenReturn(1L);
        when(utilisateurCourantService.exigerAdministrateur()).thenThrow(new NonAuthentifieException("En-tête requis"));

        assertThrows(NonAuthentifieException.class, () -> service.inscrire(requete()));
        verify(utilisateurRepository, never()).save(any());
    }

    @Test
    void inscrire_refuseeSiUtilisateurNonAdministrateur() {
        when(utilisateurRepository.count()).thenReturn(3L);
        when(utilisateurCourantService.exigerAdministrateur()).thenThrow(new AccesRefuseException("Réservé"));

        assertThrows(AccesRefuseException.class, () -> service.inscrire(requete()));
        verify(utilisateurRepository, never()).save(any());
    }

    @Test
    void inscrire_autoriseePourAdministrateur_avecRole_etJournalise() {
        UtilisateurRequest requete = requete();
        requete.setIdRole(2L);
        Role role = Role.builder().idRole(2L).nomRole("AGENT").build();
        when(utilisateurRepository.count()).thenReturn(1L);
        when(utilisateurCourantService.exigerAdministrateur()).thenReturn(admin);
        when(utilisateurRepository.existsByEmail("fatou@louga.sn")).thenReturn(false);
        when(roleRepository.findById(2L)).thenReturn(Optional.of(role));
        when(utilisateurRepository.save(any(Utilisateur.class))).thenAnswer(i -> i.getArgument(0));

        service.inscrire(requete);

        ArgumentCaptor<Utilisateur> captor = ArgumentCaptor.forClass(Utilisateur.class);
        verify(utilisateurRepository).save(captor.capture());
        assertSame(role, captor.getValue().getRole());
        verify(journalService).enregistrer(eq("INSCRIPTION_UTILISATEUR"), anyString(), eq(10L));
    }

    // ---------- Authentification ----------

    @Test
    void authentifier_succesJournaliseLaConnexion() {
        Utilisateur u = Utilisateur.builder().idUtilisateur(3L).email("fatou@louga.sn")
                .motDePasse(encoder.encode("secret123")).statutCompte(StatutCompte.ACTIF).build();
        when(utilisateurRepository.findByEmail("fatou@louga.sn")).thenReturn(Optional.of(u));

        service.authentifier("fatou@louga.sn", "secret123");

        verify(journalService).enregistrer(eq("CONNEXION"), anyString(), eq(3L));
    }

    @Test
    void authentifier_mauvaisMotDePasseNeJournalisePas() {
        Utilisateur u = Utilisateur.builder().idUtilisateur(3L).email("fatou@louga.sn")
                .motDePasse(encoder.encode("secret123")).statutCompte(StatutCompte.ACTIF).build();
        when(utilisateurRepository.findByEmail("fatou@louga.sn")).thenReturn(Optional.of(u));

        assertThrows(BusinessException.class, () -> service.authentifier("fatou@louga.sn", "mauvais"));
        verify(journalService, never()).enregistrer(anyString(), anyString(), anyLong());
    }

    @Test
    void authentifier_compteInactifNeJournalisePas() {
        Utilisateur u = Utilisateur.builder().idUtilisateur(3L).email("fatou@louga.sn")
                .motDePasse(encoder.encode("secret123")).statutCompte(StatutCompte.INACTIF).build();
        when(utilisateurRepository.findByEmail("fatou@louga.sn")).thenReturn(Optional.of(u));

        assertThrows(BusinessException.class, () -> service.authentifier("fatou@louga.sn", "secret123"));
        verify(journalService, never()).enregistrer(anyString(), anyString(), anyLong());
    }

    // ---------- Suppression ----------

    @Test
    void supprimer_refuseSiL_utilisateurADesEntreesDeJournal() {
        when(utilisateurCourantService.exigerAdministrateur()).thenReturn(admin);
        when(utilisateurRepository.findById(3L)).thenReturn(Optional.of(Utilisateur.builder().idUtilisateur(3L).email("x@y.sn").build()));
        when(journalRepository.existsByUtilisateurIdUtilisateur(3L)).thenReturn(true);

        assertThrows(BusinessException.class, () -> service.supprimer(3L));
        verify(utilisateurRepository, never()).delete(any());
    }

    @Test
    void supprimer_refuseSiNonAdministrateur() {
        when(utilisateurCourantService.exigerAdministrateur()).thenThrow(new AccesRefuseException("Réservé"));

        assertThrows(AccesRefuseException.class, () -> service.supprimer(3L));
        verify(utilisateurRepository, never()).delete(any());
    }

    // ---------- Activation / désactivation ----------

    @Test
    void desactiver_administrateur_passeLeCompteAInactifEtJournalise() {
        when(utilisateurCourantService.exigerAdministrateur()).thenReturn(admin);
        Utilisateur u = Utilisateur.builder().idUtilisateur(3L).email("x@y.sn").statutCompte(StatutCompte.ACTIF).build();
        when(utilisateurRepository.findById(3L)).thenReturn(Optional.of(u));
        when(utilisateurRepository.save(any(Utilisateur.class))).thenAnswer(i -> i.getArgument(0));

        service.desactiver(3L);

        assertEquals(StatutCompte.INACTIF, u.getStatutCompte());
        verify(journalService).enregistrer(eq("DESACTIVATION_UTILISATEUR"), anyString(), eq(10L));
    }

    @Test
    void activer_administrateur_passeLeCompteAActifEtJournalise() {
        when(utilisateurCourantService.exigerAdministrateur()).thenReturn(admin);
        Utilisateur u = Utilisateur.builder().idUtilisateur(3L).email("x@y.sn").statutCompte(StatutCompte.INACTIF).build();
        when(utilisateurRepository.findById(3L)).thenReturn(Optional.of(u));
        when(utilisateurRepository.save(any(Utilisateur.class))).thenAnswer(i -> i.getArgument(0));

        service.activer(3L);

        assertEquals(StatutCompte.ACTIF, u.getStatutCompte());
        verify(journalService).enregistrer(eq("ACTIVATION_UTILISATEUR"), anyString(), eq(10L));
    }

    @Test
    void desactiver_refuseSiNonAdministrateur() {
        when(utilisateurCourantService.exigerAdministrateur()).thenThrow(new AccesRefuseException("Réservé"));

        assertThrows(AccesRefuseException.class, () -> service.desactiver(3L));
        verify(utilisateurRepository, never()).save(any());
        verify(journalService, never()).enregistrer(anyString(), anyString(), anyLong());
    }

    @Test
    void activer_refuseSiNonAdministrateur() {
        when(utilisateurCourantService.exigerAdministrateur()).thenThrow(new AccesRefuseException("Réservé"));

        assertThrows(AccesRefuseException.class, () -> service.activer(3L));
        verify(utilisateurRepository, never()).save(any());
        verify(journalService, never()).enregistrer(anyString(), anyString(), anyLong());
    }

    // ---------- Attribution / modification de rôle ----------

    @Test
    void attribuerRole_refuseSiNonAdministrateur() {
        when(utilisateurCourantService.exigerAdministrateur()).thenThrow(new AccesRefuseException("Réservé"));

        assertThrows(AccesRefuseException.class, () -> service.attribuerRole(3L, 1L));
        verify(utilisateurRepository, never()).save(any());
        verify(journalService, never()).enregistrer(anyString(), anyString(), anyLong());
    }

    @Test
    void attribuerRole_autoriseePourAdministrateur_etJournalise() {
        Role role = Role.builder().idRole(2L).nomRole("AGENT").build();
        Utilisateur cible = Utilisateur.builder().idUtilisateur(3L).email("x@y.sn").build();
        when(utilisateurCourantService.exigerAdministrateur()).thenReturn(admin);
        when(utilisateurRepository.findById(3L)).thenReturn(Optional.of(cible));
        when(roleRepository.findById(2L)).thenReturn(Optional.of(role));
        when(utilisateurRepository.save(any(Utilisateur.class))).thenAnswer(i -> i.getArgument(0));

        service.attribuerRole(3L, 2L);

        assertSame(role, cible.getRole());
        verify(journalService).enregistrer(eq("ATTRIBUTION_ROLE"), anyString(), eq(10L));
    }

    @Test
    void modifier_changementDeRoleRefuseSiNonAdministrateur() {
        UtilisateurRequest requete = requete();
        requete.setIdRole(2L);
        Utilisateur cible = Utilisateur.builder().idUtilisateur(3L).email("x@y.sn").build();
        when(utilisateurCourantService.exiger()).thenReturn(Utilisateur.builder().idUtilisateur(4L).build());
        when(utilisateurRepository.findById(3L)).thenReturn(Optional.of(cible));
        when(utilisateurCourantService.exigerAdministrateur()).thenThrow(new AccesRefuseException("Réservé"));

        assertThrows(AccesRefuseException.class, () -> service.modifier(3L, requete));
        assertNull(cible.getRole());
        verify(utilisateurRepository, never()).save(any());
    }

    @Test
    void modifier_changementDeRoleAutoriseSiAdministrateur() {
        UtilisateurRequest requete = requete();
        requete.setIdRole(2L);
        Role nouveauRole = Role.builder().idRole(2L).nomRole("AGENT").build();
        Utilisateur cible = Utilisateur.builder().idUtilisateur(3L).email("x@y.sn").build();
        when(utilisateurCourantService.exiger()).thenReturn(admin);
        when(utilisateurRepository.findById(3L)).thenReturn(Optional.of(cible));
        when(utilisateurCourantService.exigerAdministrateur()).thenReturn(admin);
        when(roleRepository.findById(2L)).thenReturn(Optional.of(nouveauRole));
        when(utilisateurRepository.save(any(Utilisateur.class))).thenAnswer(i -> i.getArgument(0));

        service.modifier(3L, requete);

        assertSame(nouveauRole, cible.getRole());
        verify(journalService).enregistrer(eq("MODIFICATION_UTILISATEUR"), anyString(), eq(10L));
    }

    @Test
    void modifier_sansChangementDeRole_resteAccessibleAUtilisateurActif() {
        UtilisateurRequest requete = requete();
        requete.setIdRole(2L);
        Role roleActuel = Role.builder().idRole(2L).nomRole("AGENT").build();
        Utilisateur cible = Utilisateur.builder().idUtilisateur(3L).email("x@y.sn").role(roleActuel).build();
        when(utilisateurCourantService.exiger()).thenReturn(Utilisateur.builder().idUtilisateur(4L).build());
        when(utilisateurRepository.findById(3L)).thenReturn(Optional.of(cible));
        when(roleRepository.findById(2L)).thenReturn(Optional.of(roleActuel));
        when(utilisateurRepository.save(any(Utilisateur.class))).thenAnswer(i -> i.getArgument(0));

        service.modifier(3L, requete);

        verify(utilisateurCourantService, never()).exigerAdministrateur();
        verify(journalService).enregistrer(eq("MODIFICATION_UTILISATEUR"), anyString(), eq(4L));
    }
}
