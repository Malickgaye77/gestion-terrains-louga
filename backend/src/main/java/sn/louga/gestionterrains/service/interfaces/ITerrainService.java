package sn.louga.gestionterrains.service.interfaces;

import sn.louga.gestionterrains.dto.request.TerrainRequest;
import sn.louga.gestionterrains.dto.request.TerrainUpdateRequest;
import sn.louga.gestionterrains.dto.response.TerrainResponse;

import java.util.List;

public interface ITerrainService {
    TerrainResponse creer(TerrainRequest request);
    TerrainResponse modifier(Long id, TerrainUpdateRequest request);
    TerrainResponse trouverParId(Long id);
    TerrainResponse trouverParNumeroParcelle(String numeroParcelle);
    List<TerrainResponse> listerTous();
    List<TerrainResponse> listerParProprietaire(Long idProprietaire);
    void supprimer(Long id);
}
