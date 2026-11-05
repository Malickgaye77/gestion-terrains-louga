package sn.louga.gestionterrains.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import sn.louga.gestionterrains.entity.Proprietaire;

import java.util.Optional;

@Repository
public interface ProprietaireRepository extends JpaRepository<Proprietaire, Long> {
    Optional<Proprietaire> findByNumeroIdentite(String numeroIdentite);
    boolean existsByNumeroIdentite(String numeroIdentite);
    Optional<Proprietaire> findByEmail(String email);
}
