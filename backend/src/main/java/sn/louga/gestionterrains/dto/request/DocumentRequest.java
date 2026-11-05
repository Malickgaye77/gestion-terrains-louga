package sn.louga.gestionterrains.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import sn.louga.gestionterrains.enums.TypeDocument;

@Data
public class DocumentRequest {
    @NotBlank(message = "Le nom du document est obligatoire")
    private String nomDocument;

    @NotNull(message = "Le type de document est obligatoire")
    private TypeDocument typeDocument;

    private String cheminFichier;
    private String description;

    @NotNull(message = "Le terrain est obligatoire")
    private Long idTerrain;

    @NotNull(message = "Le propriétaire est obligatoire")
    private Long idProprietaire;
}
