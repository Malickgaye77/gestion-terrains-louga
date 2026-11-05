package sn.louga.gestionterrains.service.interfaces;

import sn.louga.gestionterrains.dto.response.JournalActiviteResponse;

import java.util.List;

public interface IJournalActiviteService {
    JournalActiviteResponse enregistrer(String action, String description, Long idUtilisateur);
    List<JournalActiviteResponse> listerTous();
    List<JournalActiviteResponse> listerParUtilisateur(Long idUtilisateur);
}
