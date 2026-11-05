package sn.louga.gestionterrains.service.interfaces;

import sn.louga.gestionterrains.entity.Utilisateur;

import java.util.Optional;

/**
 * Fournit l'utilisateur à l'origine de la requête courante.
 * TEMPORAIRE : basé sur l'en-tête HTTP X-Utilisateur-Id (développement et tests uniquement).
 * À remplacer par une authentification Spring Security + JWT avant la mise en production.
 */
public interface IUtilisateurCourantService {

    /** Utilisateur courant obligatoire : en-tête présent, utilisateur existant et compte ACTIF. */
    Utilisateur exiger();

    /**
     * Utilisateur courant obligatoire ET ayant le rôle administrateur (propriété app.securite.role-administrateur).
     * Lève NonAuthentifieException (401) si non identifié, AccesRefuseException (403) si ce n'est pas un administrateur.
     * Protection intermédiaire de développement : l'identité reste celle de l'en-tête temporaire X-Utilisateur-Id.
     */
    Utilisateur exigerAdministrateur();

    /** Utilisateur courant s'il y a un en-tête ; vide sinon. Lève une erreur si l'en-tête est invalide. */
    Optional<Utilisateur> obtenir();
}

