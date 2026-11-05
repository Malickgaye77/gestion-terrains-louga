package sn.louga.gestionterrains.service.impl;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import sn.louga.gestionterrains.entity.Utilisateur;
import sn.louga.gestionterrains.enums.StatutCompte;
import sn.louga.gestionterrains.exception.AccesRefuseException;
import sn.louga.gestionterrains.exception.NonAuthentifieException;
import sn.louga.gestionterrains.repository.UtilisateurRepository;
import sn.louga.gestionterrains.service.interfaces.IUtilisateurCourantService;

import java.util.Optional;

/**
 * TEMPORAIRE : identification via l'en-tête X-Utilisateur-Id (développement et tests).
 * À remplacer par Spring Security + JWT avant la mise en production.
 */
@Service
@RequiredArgsConstructor
public class UtilisateurCourantServiceImpl implements IUtilisateurCourantService {

    public static final String ENTETE = "X-Utilisateur-Id";

    private final UtilisateurRepository utilisateurRepository;

    /** Valeur de Role.nomRole désignant l'administrateur (propriété app.securite.role-administrateur). */
    @Value("${app.securite.role-administrateur:ADMINISTRATEUR}")
    private String roleAdministrateur;

    @Override
    public Utilisateur exigerAdministrateur() {
        Utilisateur utilisateur = exiger();
        if (roleAdministrateur == null || roleAdministrateur.isBlank()) {
            throw new AccesRefuseException("Le rôle administrateur n'est pas configuré (app.securite.role-administrateur).");
        }
        if (utilisateur.getRole() == null
                || !roleAdministrateur.trim().equalsIgnoreCase(utilisateur.getRole().getNomRole())) {
            throw new AccesRefuseException("Cette opération est réservée à un utilisateur ayant le rôle "
                    + roleAdministrateur.trim() + ".");
        }
        return utilisateur;
    }

    @Override
    public Utilisateur exiger() {
        return obtenir().orElseThrow(() ->
                new NonAuthentifieException("L'en-tête " + ENTETE + " est obligatoire pour cette opération."));
    }

    @Override
    public Optional<Utilisateur> obtenir() {
        if (!(RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attributes)) {
            return Optional.empty();
        }
        HttpServletRequest request = attributes.getRequest();
        String valeur = request.getHeader(ENTETE);
        if (valeur == null || valeur.isBlank()) {
            return Optional.empty();
        }
        long id;
        try {
            id = Long.parseLong(valeur.trim());
        } catch (NumberFormatException e) {
            throw new NonAuthentifieException("L'en-tête " + ENTETE + " est invalide.");
        }
        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() -> new NonAuthentifieException("Utilisateur courant introuvable."));
        if (utilisateur.getStatutCompte() != StatutCompte.ACTIF) {
            throw new NonAuthentifieException("Le compte de l'utilisateur courant n'est pas actif.");
        }
        return Optional.of(utilisateur);
    }
}

