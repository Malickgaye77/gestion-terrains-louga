package sn.louga.gestionterrains.service.interfaces;

import sn.louga.gestionterrains.dto.request.ProprietaireRequest;
import sn.louga.gestionterrains.dto.response.ProprietaireResponse;

import java.util.List;

public interface IProprietaireService {
    ProprietaireResponse creer(ProprietaireRequest request);
    ProprietaireResponse modifier(Long id, ProprietaireRequest request);
    ProprietaireResponse trouverParId(Long id);
    List<ProprietaireResponse> listerTous();
    void supprimer(Long id);
}
