package sn.louga.gestionterrains.service.interfaces;

import sn.louga.gestionterrains.dto.request.DocumentRequest;
import sn.louga.gestionterrains.dto.response.DocumentResponse;

import java.util.List;

public interface IDocumentService {
    DocumentResponse creer(DocumentRequest request);
    DocumentResponse trouverParId(Long id);
    List<DocumentResponse> listerTous();
    List<DocumentResponse> listerParTerrain(Long idTerrain);
    List<DocumentResponse> listerParProprietaire(Long idProprietaire);
    void supprimer(Long id);
}
