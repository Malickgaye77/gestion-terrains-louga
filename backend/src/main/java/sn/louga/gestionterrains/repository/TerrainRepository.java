package sn.louga.gestionterrains.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import sn.louga.gestionterrains.entity.Terrain;
import sn.louga.gestionterrains.enums.StatutJuridique;
import sn.louga.gestionterrains.enums.TypeTerrain;

import java.util.List;
import java.util.Optional;

@Repository
public interface TerrainRepository extends JpaRepository<Terrain, Long> {
    Optional<Terrain> findByNumeroParcelle(String numeroParcelle);
    boolean existsByNumeroParcelle(String numeroParcelle);
    List<Terrain> findByProprietaireIdProprietaire(Long idProprietaire);
    boolean existsByProprietaireIdProprietaire(Long idProprietaire);
    List<Terrain> findByTypeTerrain(TypeTerrain typeTerrain);
    List<Terrain> findByStatutJuridique(StatutJuridique statutJuridique);
}
