package sn.louga.gestionterrains.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import sn.louga.gestionterrains.entity.JournalActivite;

import java.util.List;

@Repository
public interface JournalActiviteRepository extends JpaRepository<JournalActivite, Long> {
    List<JournalActivite> findByUtilisateurIdUtilisateur(Long idUtilisateur);
    List<JournalActivite> findAllByOrderByDateHeureDesc();
    boolean existsByUtilisateurIdUtilisateur(Long idUtilisateur);
}
