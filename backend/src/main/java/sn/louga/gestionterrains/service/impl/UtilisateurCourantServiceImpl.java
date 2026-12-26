package sn.louga.gestionterrains.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import sn.louga.gestionterrains.entity.Utilisateur;
import sn.louga.gestionterrains.enums.StatutCompte;
import sn.louga.gestionterrains.exception.AccesRefuseException;
import sn.louga.gestionterrains.exception.NonAuthentifieException;
import sn.louga.gestionterrains.repository.UtilisateurRepository;
import sn.louga.gestionterrains.service.interfaces.IUtilisateurCourantService;

import java.util.Arrays;
import java.util.Optional;

/**
 * Identification de l'utilisateur courant à partir du jeton JWT.
 * Le filtre JwtAuthenticationFilter place l'identifiant de l'utilisateur dans le SecurityContext ;
 * le rôle et le statut du compte sont relus en base à chaque appel (un compte désactivé perd l'accès immédiatement).
 */
@Service
@RequiredArgsConstructor
public class UtilisateurCourantServiceImpl implements IUtilisateurCourantService {

    private final UtilisateurRepository utilisateurRepository;

    /** Valeur de Role.nomRole désignant l'administrateur (propriété app.securite.role-administrateur). */
    @Value("${app.securite.role-administrateur:ADMINISTRATEUR}")
    private String roleAdministrateur;

    @Override
    public Utilisateur exigerAdministrateur() {
        if (roleAdministrateur == null || roleAdministrateur.isBlank()) {
            throw new AccesRefuseException("Le rôle administrateur n'est pas configuré (app.securite.role-administrateur).");
        }
        return exigerRole(roleAdministrateur.trim());
    }

    @Override
    public Utilisateur exigerRole(String... rolesAutorises) {
        Utilisateur utilisateur = exiger();
        String nomRole = utilisateur.getRole() == null ? null : utilisateur.getRole().getNomRole();
        boolean autorise = nomRole != null
                && Arrays.stream(rolesAutorises).anyMatch(r -> r.equalsIgnoreCase(nomRole.trim()));
        if (!autorise) {
            throw new AccesRefuseException("Accès refusé : cette opération est réservée au rôle "
                    + String.join(" ou ", rolesAutorises) + ".");
        }
        return utilisateur;
    }

    @Override
    public Utilisateur exiger() {
        return obtenir().orElseThrow(() ->
                new NonAuthentifieException("Authentification requise : jeton JWT manquant ou invalide."));
    }

    @Override
    public Optional<Utilisateur> obtenir() {
        Authentication authentification = SecurityContextHolder.getContext().getAuthentication();
        if (authentification == null || !authentification.isAuthenticated()
                || !(authentification.getPrincipal() instanceof Long id)) {
            return Optional.empty();
        }
        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() -> new NonAuthentifieException("Utilisateur courant introuvable."));
        if (utilisateur.getStatutCompte() != StatutCompte.ACTIF) {
            throw new NonAuthentifieException("Le compte de l'utilisateur courant n'est pas actif.");
        }
        return Optional.of(utilisateur);
    }
}
