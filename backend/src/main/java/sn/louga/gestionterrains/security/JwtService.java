package sn.louga.gestionterrains.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import sn.louga.gestionterrains.entity.Utilisateur;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;

/** Génération et vérification des jetons JWT (signature HMAC-SHA256). */
@Service
public class JwtService {

    private final SecretKey cle;
    private final long dureeMinutes;

    public JwtService(@Value("${app.securite.jwt.secret}") String secret,
                      @Value("${app.securite.jwt.duree-minutes:480}") long dureeMinutes) {
        byte[] octets = secret.getBytes(StandardCharsets.UTF_8);
        if (octets.length < 32) {
            throw new IllegalStateException("app.securite.jwt.secret doit contenir au moins 32 caractères.");
        }
        this.cle = Keys.hmacShaKeyFor(octets);
        this.dureeMinutes = dureeMinutes;
    }

    /** Crée un jeton dont le sujet est l'identifiant de l'utilisateur. */
    public String generer(Utilisateur utilisateur) {
        Instant maintenant = Instant.now();
        return Jwts.builder()
                .subject(String.valueOf(utilisateur.getIdUtilisateur()))
                .issuedAt(Date.from(maintenant))
                .expiration(Date.from(maintenant.plusSeconds(dureeMinutes * 60)))
                .signWith(cle)
                .compact();
    }

    /** Retourne l'identifiant de l'utilisateur si le jeton est valide (signature correcte, non expiré), sinon vide. */
    public Optional<Long> lireIdUtilisateur(String jeton) {
        try {
            Claims claims = Jwts.parser().verifyWith(cle).build().parseSignedClaims(jeton).getPayload();
            return Optional.of(Long.parseLong(claims.getSubject()));
        } catch (JwtException | IllegalArgumentException e) {
            return Optional.empty();
        }
    }
}
