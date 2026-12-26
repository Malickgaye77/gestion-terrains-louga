package sn.louga.gestionterrains.service.interfaces;

import sn.louga.gestionterrains.entity.Utilisateur;

import java.util.Optional;

/**
 * Fournit l'utilisateur à l'origine de la requête courante, identifié par le jeton JWT
 * (en-tête Authorization: Bearer ...) vérifié par JwtAuthenticationFilter.
 */
public interface IUtilisateurCourantService {

    /** Utilisateur courant obligatoire : jeton valide, utilisateur existant et compte ACTIF. Sinon NonAuthentifieException (401). */
    Utilisateur exiger();

    /**
     * Utilisateur courant obligatoire ET ayant le rôle administrateur (propriété app.securite.role-administrateur).
     * Lève NonAuthentifieException (401) si non identifié, AccesRefuseException (403) si ce n'est pas un administrateur.
     */
    Utilisateur exigerAdministrateur();

    /**
     * Utilisateur courant obligatoire ET ayant l'un des rôles indiqués (Role.nomRole, insensible à la casse).
     * Lève NonAuthentifieException (401) si non identifié, AccesRefuseException (403) si le rôle ne convient pas.
     */
    Utilisateur exigerRole(String... rolesAutorises);

    /** Utilisateur courant s'il y a un jeton valide ; vide sinon. */
    Optional<Utilisateur> obtenir();
}
