package sn.louga.gestionterrains.dto.response;

import lombok.Data;
import sn.louga.gestionterrains.enums.StatutCompte;

import java.time.LocalDateTime;

@Data
public class UtilisateurResponse {
    private Long idUtilisateur;
    private String nom;
    private String prenom;
    private String email;
    private String telephone;
    private StatutCompte statutCompte;
    private LocalDateTime dateCreation;
    private String nomRole;
    private String token;
}
