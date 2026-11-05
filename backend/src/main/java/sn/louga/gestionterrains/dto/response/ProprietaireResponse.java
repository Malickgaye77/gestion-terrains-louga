package sn.louga.gestionterrains.dto.response;

import lombok.Data;

@Data
public class ProprietaireResponse {
    private Long idProprietaire;
    private String nom;
    private String prenom;
    private String numeroIdentite;
    private String telephone;
    private String adresse;
    private String email;
}
