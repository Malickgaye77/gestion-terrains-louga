package sn.louga.gestionterrains.dto.response;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class JournalActiviteResponse {
    private Long idJournal;
    private String action;
    private LocalDateTime dateHeure;
    private String description;
    private Long idUtilisateur;
    private String nomUtilisateur;
    private String prenomUtilisateur;
}
