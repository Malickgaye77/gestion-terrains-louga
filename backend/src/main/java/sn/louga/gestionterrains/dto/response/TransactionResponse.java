package sn.louga.gestionterrains.dto.response;

import lombok.Data;
import sn.louga.gestionterrains.enums.StatutTransaction;
import sn.louga.gestionterrains.enums.TypeTransaction;

import java.time.LocalDate;

@Data
public class TransactionResponse {
    private Long idTransaction;
    private TypeTransaction typeTransaction;
    private LocalDate dateTransaction;
    private StatutTransaction statut;
    private String observation;
    private Long idProprietaire;
    private String nomProprietaire;
    private String prenomProprietaire;
    private Long idTerrain;
    private String numeroParcelle;
}
