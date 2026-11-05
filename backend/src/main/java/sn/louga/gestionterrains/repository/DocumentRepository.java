package sn.louga.gestionterrains.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import sn.louga.gestionterrains.entity.Document;

import java.util.List;

@Repository
public interface DocumentRepository extends JpaRepository<Document, Long> {
    List<Document> findByTerrainIdTerrain(Long idTerrain);
    List<Document> findByProprietaireIdProprietaire(Long idProprietaire);
    boolean existsByProprietaireIdProprietaire(Long idProprietaire);
    boolean existsByTerrainIdTerrain(Long idTerrain);
}
