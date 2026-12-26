package sn.louga.gestionterrains.dto.response;

import lombok.Data;
import sn.louga.gestionterrains.enums.TypeDocument;

import java.time.LocalDate;

@Data
public class DocumentResponse {
    private Long idDocument;
    private String nomDocument;
    private TypeDocument typeDocument;
    private LocalDate dateAjout;
    private String cheminFichier;
    private String description;
    private Long idTerrain;
    private String numeroParcelle;
    private Long idProprietaire;
    private String nomProprietaire;
    private String prenomProprietaire;
}
