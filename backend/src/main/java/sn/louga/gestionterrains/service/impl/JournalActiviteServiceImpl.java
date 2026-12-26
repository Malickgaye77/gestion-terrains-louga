package sn.louga.gestionterrains.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sn.louga.gestionterrains.dto.response.JournalActiviteResponse;
import sn.louga.gestionterrains.entity.JournalActivite;
import sn.louga.gestionterrains.entity.Utilisateur;
import sn.louga.gestionterrains.exception.ResourceNotFoundException;
import sn.louga.gestionterrains.repository.JournalActiviteRepository;
import sn.louga.gestionterrains.repository.UtilisateurRepository;
import sn.louga.gestionterrains.service.interfaces.IJournalActiviteService;
import sn.louga.gestionterrains.service.interfaces.IUtilisateurCourantService;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class JournalActiviteServiceImpl implements IJournalActiviteService {

    private final JournalActiviteRepository journalRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final IUtilisateurCourantService utilisateurCourantService;

    /** Appelée en interne par les autres services : aucun contrôle de rôle ici. */
    @Override
    public JournalActiviteResponse enregistrer(String action, String description, Long idUtilisateur) {
        Utilisateur utilisateur = utilisateurRepository.findById(idUtilisateur)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", idUtilisateur));
        JournalActivite journal = JournalActivite.builder()
                .action(action)
                .description(description)
                .dateHeure(LocalDateTime.now())
                .utilisateur(utilisateur)
                .build();
        return toResponse(journalRepository.save(journal));
    }

    @Override
    @Transactional(readOnly = true)
    public List<JournalActiviteResponse> listerTous() {
        utilisateurCourantService.exigerAdministrateur();
        return journalRepository.findAllByOrderByDateHeureDesc()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<JournalActiviteResponse> listerParUtilisateur(Long idUtilisateur) {
        utilisateurCourantService.exigerAdministrateur();
        return journalRepository.findByUtilisateurIdUtilisateur(idUtilisateur)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    private JournalActiviteResponse toResponse(JournalActivite j) {
        JournalActiviteResponse r = new JournalActiviteResponse();
        r.setIdJournal(j.getIdJournal());
        r.setAction(j.getAction());
        r.setDateHeure(j.getDateHeure());
        r.setDescription(j.getDescription());
        if (j.getUtilisateur() != null) {
            r.setIdUtilisateur(j.getUtilisateur().getIdUtilisateur());
            r.setNomUtilisateur(j.getUtilisateur().getNom());
            r.setPrenomUtilisateur(j.getUtilisateur().getPrenom());
        }
        return r;
    }
}
