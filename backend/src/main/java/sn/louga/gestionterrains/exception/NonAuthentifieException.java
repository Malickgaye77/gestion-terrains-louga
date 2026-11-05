package sn.louga.gestionterrains.exception;

/** Utilisateur courant absent, invalide ou compte non actif (HTTP 401). */
public class NonAuthentifieException extends RuntimeException {
    public NonAuthentifieException(String message) {
        super(message);
    }
}

