package sn.louga.gestionterrains.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import sn.louga.gestionterrains.entity.Transaction;
import sn.louga.gestionterrains.enums.StatutTransaction;

import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findByProprietaireIdProprietaire(Long idProprietaire);
    List<Transaction> findByTerrainIdTerrain(Long idTerrain);
    boolean existsByProprietaireIdProprietaire(Long idProprietaire);
    boolean existsByTerrainIdTerrain(Long idTerrain);
    boolean existsByTerrainIdTerrainAndStatut(Long idTerrain, StatutTransaction statut);
}
