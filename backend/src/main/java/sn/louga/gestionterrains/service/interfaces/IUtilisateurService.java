package sn.louga.gestionterrains.service.interfaces;

import sn.louga.gestionterrains.dto.request.UtilisateurRequest;
import sn.louga.gestionterrains.dto.response.UtilisateurResponse;

import java.util.List;

public interface IUtilisateurService {
    UtilisateurResponse inscrire(UtilisateurRequest request);
    UtilisateurResponse authentifier(String email, String motDePasse);
    UtilisateurResponse trouverParId(Long id);
    UtilisateurResponse trouverParEmail(String email);
    List<UtilisateurResponse> listerTous();
    UtilisateurResponse modifier(Long id, UtilisateurRequest request);
    UtilisateurResponse attribuerRole(Long idUtilisateur, Long idRole);
    UtilisateurResponse activer(Long id);
    UtilisateurResponse desactiver(Long id);
    void supprimer(Long id);
}
