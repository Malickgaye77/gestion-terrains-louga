package sn.louga.gestionterrains.exception;

/** Utilisateur identifié mais non autorisé à effectuer l'opération (HTTP 403). */
public class AccesRefuseException extends RuntimeException {
    public AccesRefuseException(String message) {
        super(message);
    }
}

