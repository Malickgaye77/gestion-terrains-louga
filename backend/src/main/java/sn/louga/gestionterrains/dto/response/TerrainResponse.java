package sn.louga.gestionterrains.dto.response;

import lombok.Data;
import sn.louga.gestionterrains.enums.StatutJuridique;
import sn.louga.gestionterrains.enums.TypeTerrain;

import java.time.LocalDate;

@Data
public class TerrainResponse {
    private Long idTerrain;
    private String numeroParcelle;
    private Double superficie;
    private String localisation;
    private TypeTerrain typeTerrain;
    private StatutJuridique statutJuridique;
    private LocalDate dateEnregistrement;
    private String observation;
    private String nomProprietaire;
    private String prenomProprietaire;
    private Long idProprietaire;
    private Double latitude;
    private Double longitude;
}
