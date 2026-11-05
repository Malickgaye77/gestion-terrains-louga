package sn.louga.gestionterrains.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;
import sn.louga.gestionterrains.enums.StatutJuridique;
import sn.louga.gestionterrains.enums.TypeTerrain;

/**
 * Modification ordinaire d'un terrain. Le propriétaire n'est volontairement pas modifiable ici :
 * tout changement de propriétaire doit passer par une transaction.
 */
@Data
public class TerrainUpdateRequest {
    @NotBlank(message = "Le numéro de parcelle est obligatoire")
    private String numeroParcelle;

    @NotNull(message = "La superficie est obligatoire")
    @Positive(message = "La superficie doit être positive")
    private Double superficie;

    @NotBlank(message = "La localisation est obligatoire")
    private String localisation;

    @NotNull(message = "Le type de terrain est obligatoire")
    private TypeTerrain typeTerrain;

    @NotNull(message = "Le statut juridique est obligatoire")
    private StatutJuridique statutJuridique;

    private String observation;
}

