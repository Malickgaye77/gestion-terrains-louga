package sn.louga.gestionterrains.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sn.louga.gestionterrains.dto.request.UtilisateurRequest;
import sn.louga.gestionterrains.dto.response.UtilisateurResponse;
import sn.louga.gestionterrains.entity.Role;
import sn.louga.gestionterrains.entity.Utilisateur;
import sn.louga.gestionterrains.enums.StatutCompte;
import sn.louga.gestionterrains.exception.BusinessException;
import sn.louga.gestionterrains.exception.ResourceNotFoundException;
import sn.louga.gestionterrains.repository.JournalActiviteRepository;
import sn.louga.gestionterrains.repository.RoleRepository;
import sn.louga.gestionterrains.repository.UtilisateurRepository;
import sn.louga.gestionterrains.service.interfaces.IJournalActiviteService;
import sn.louga.gestionterrains.service.interfaces.IUtilisateurCourantService;
import sn.louga.gestionterrains.service.interfaces.IUtilisateurService;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class UtilisateurServiceImpl implements IUtilisateurService {

    private static final String ERREUR_IDENTIFIANTS = "Email ou mot de passe incorrect.";

    private final UtilisateurRepository utilisateurRepository;
    private final RoleRepository roleRepository;
    private final JournalActiviteRepository journalRepository;
    private final PasswordEncoder passwordEncoder;
    private final IUtilisateurCourantService utilisateurCourantService;
    private final IJournalActiviteService journalService;

    @Override
    public UtilisateurResponse inscrire(UtilisateurRequest request) {
        // Premier compte : inscription anonyme autorisée uniquement si aucun utilisateur n'existe.
        // Ensuite : réservée à un administrateur (protection intermédiaire, en-tête X-Utilisateur-Id temporaire).
        Utilisateur courant = utilisateurRepository.count() == 0
                ? null
                : utilisateurCourantService.exigerAdministrateur();
        if (utilisateurRepository.existsByEmail(request.getEmail())) {
            throw new BusinessException("Un utilisateur avec l'email '" + request.getEmail() + "' existe déjà.");
        }
        Utilisateur utilisateur = Utilisateur.builder()
                .nom(request.getNom())
                .prenom(request.getPrenom())
                .email(request.getEmail())
                .telephone(request.getTelephone())
                .motDePasse(passwordEncoder.encode(request.getMotDePasse()))
                .statutCompte(StatutCompte.ACTIF)
                .dateCreation(LocalDateTime.now())
                .build();
        if (request.getIdRole() != null) {
            Role role = roleRepository.findById(request.getIdRole())
                    .orElseThrow(() -> new ResourceNotFoundException("Role", request.getIdRole()));
            utilisateur.setRole(role);
        }
        Utilisateur saved = utilisateurRepository.save(utilisateur);
        if (courant != null) {
            journalService.enregistrer("INSCRIPTION_UTILISATEUR",
                    "Utilisateur inscrit : " + saved.getEmail() + " (id " + saved.getIdUtilisateur() + ")",
                    courant.getIdUtilisateur());
        }
        return toResponse(saved);
    }

    @Override
    public UtilisateurResponse authentifier(String email, String motDePasse) {
        if (email == null || email.isBlank() || motDePasse == null || motDePasse.isBlank()) {
            throw new BusinessException(ERREUR_IDENTIFIANTS);
        }
        Utilisateur utilisateur = utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new BusinessException(ERREUR_IDENTIFIANTS));
        if (!passwordEncoder.matches(motDePasse, utilisateur.getMotDePasse())) {
            throw new BusinessException(ERREUR_IDENTIFIANTS);
        }
        if (utilisateur.getStatutCompte() != StatutCompte.ACTIF) {
            throw new BusinessException("Votre compte est " + utilisateur.getStatutCompte().name().toLowerCase() + ".");
        }
        journalService.enregistrer("CONNEXION",
                "Connexion de l'utilisateur " + utilisateur.getEmail(), utilisateur.getIdUtilisateur());
        return toResponse(utilisateur);
    }

    @Override
    @Transactional(readOnly = true)
    public UtilisateurResponse trouverParId(Long id) {
        return toResponse(utilisateurRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", id)));
    }

    @Override
    @Transactional(readOnly = true)
    public UtilisateurResponse trouverParEmail(String email) {
        return toResponse(utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur avec l'email " + email + " introuvable.")));
    }

    @Override
    @Transactional(readOnly = true)
    public List<UtilisateurResponse> listerTous() {
        return utilisateurRepository.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public UtilisateurResponse modifier(Long id, UtilisateurRequest request) {
        Utilisateur courant = utilisateurCourantService.exiger();
        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", id));
        // Modifier le rôle d'un utilisateur est réservé à un administrateur.
        if (request.getIdRole() != null && changeLeRole(utilisateur, request.getIdRole())) {
            courant = utilisateurCourantService.exigerAdministrateur();
        }
        utilisateur.setNom(request.getNom());
        utilisateur.setPrenom(request.getPrenom());
        utilisateur.setTelephone(request.getTelephone());
        if (request.getIdRole() != null) {
            Role role = roleRepository.findById(request.getIdRole())
                    .orElseThrow(() -> new ResourceNotFoundException("Role", request.getIdRole()));
            utilisateur.setRole(role);
        }
        Utilisateur saved = utilisateurRepository.save(utilisateur);
        journalService.enregistrer("MODIFICATION_UTILISATEUR",
                "Utilisateur modifié : " + saved.getEmail() + " (id " + id + ")", courant.getIdUtilisateur());
        return toResponse(saved);
    }
    @Override
    public UtilisateurResponse attribuerRole(Long idUtilisateur, Long idRole) {

        // Récupérer l'utilisateur connecté (rôle administrateur obligatoire)
        Utilisateur courant = utilisateurCourantService.exigerAdministrateur();

        // Rechercher l'utilisateur à modifier
        Utilisateur utilisateur = utilisateurRepository.findById(idUtilisateur)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", idUtilisateur));

        // Rechercher le rôle à attribuer
        Role role = roleRepository.findById(idRole)
                .orElseThrow(() -> new ResourceNotFoundException("Role", idRole));

        // Associer le rôle à l'utilisateur
        utilisateur.setRole(role);

        // Enregistrer la modification
        Utilisateur saved = utilisateurRepository.save(utilisateur);

        // Enregistrer l'action dans le journal
        journalService.enregistrer(
                "ATTRIBUTION_ROLE",
                "Rôle " + role.getNomRole() + " attribué à " + saved.getEmail(),
                courant.getIdUtilisateur()
        );

        return toResponse(saved);
    }
    @Override
    public UtilisateurResponse activer(Long id) {
        return changerStatut(id, StatutCompte.ACTIF, "ACTIVATION_UTILISATEUR", "activé");
    }

    @Override
    public UtilisateurResponse desactiver(Long id) {
        return changerStatut(id, StatutCompte.INACTIF, "DESACTIVATION_UTILISATEUR", "désactivé");
    }

    @Override
    public void supprimer(Long id) {
        Utilisateur courant = utilisateurCourantService.exigerAdministrateur();
        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", id));
        if (journalRepository.existsByUtilisateurIdUtilisateur(id)) {
            throw new BusinessException("Suppression impossible : cet utilisateur a des entrées dans le journal d'activité. Passez plutôt son compte à INACTIF.");
        }
        String email = utilisateur.getEmail();
        utilisateurRepository.delete(utilisateur);
        journalService.enregistrer("SUPPRESSION_UTILISATEUR",
                "Utilisateur supprimé : " + email + " (id " + id + ")", courant.getIdUtilisateur());
    }

    private UtilisateurResponse changerStatut(Long id, StatutCompte statut, String action, String libelle) {
        Utilisateur courant = utilisateurCourantService.exigerAdministrateur();
        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", id));
        utilisateur.setStatutCompte(statut);
        Utilisateur saved = utilisateurRepository.save(utilisateur);
        journalService.enregistrer(action,
                "Compte " + libelle + " : " + saved.getEmail() + " (id " + id + ")", courant.getIdUtilisateur());
        return toResponse(saved);
    }

    /** Vrai si le rôle demandé diffère du rôle actuel de l'utilisateur (y compris s'il n'en a pas). */
    private boolean changeLeRole(Utilisateur utilisateur, Long idRoleDemande) {
        Long idRoleActuel = utilisateur.getRole() == null ? null : utilisateur.getRole().getIdRole();
        return !idRoleDemande.equals(idRoleActuel);
    }

    private UtilisateurResponse toResponse(Utilisateur u) {
        UtilisateurResponse r = new UtilisateurResponse();
        r.setIdUtilisateur(u.getIdUtilisateur());
        r.setNom(u.getNom());
        r.setPrenom(u.getPrenom());
        r.setEmail(u.getEmail());
        r.setTelephone(u.getTelephone());
        r.setStatutCompte(u.getStatutCompte());
        r.setDateCreation(u.getDateCreation());
        if (u.getRole() != null) {
            r.setNomRole(u.getRole().getNomRole());
        }
        return r;
    }
}
