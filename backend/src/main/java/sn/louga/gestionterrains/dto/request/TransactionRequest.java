package sn.louga.gestionterrains.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import sn.louga.gestionterrains.enums.TypeTransaction;

@Data
public class TransactionRequest {
    @NotNull(message = "Le type de transaction est obligatoire")
    private TypeTransaction typeTransaction;

    private String observation;

    @NotNull(message = "Le propriétaire est obligatoire")
    private Long idProprietaire;

    @NotNull(message = "Le terrain est obligatoire")
    private Long idTerrain;
}
