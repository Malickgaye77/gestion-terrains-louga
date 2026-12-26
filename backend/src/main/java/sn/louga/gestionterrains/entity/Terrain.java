package sn.louga.gestionterrains.entity;

import jakarta.persistence.*;
import lombok.*;
import sn.louga.gestionterrains.enums.StatutJuridique;
import sn.louga.gestionterrains.enums.TypeTerrain;

import java.time.LocalDate;
import java.util.List;
import org.locationtech.jts.geom.Point;

@Entity
@Table(name = "terrains")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Terrain {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idTerrain;

    @Column(nullable = false, unique = true, length = 50)
    private String numeroParcelle;

    @Column(nullable = false)
    private Double superficie;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String localisation;
    @Column(columnDefinition = "geometry(Point,4326)")
    private Point position;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private TypeTerrain typeTerrain;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private StatutJuridique statutJuridique;

    @Column(nullable = false)
    private LocalDate dateEnregistrement;

    @Column(columnDefinition = "TEXT")
    private String observation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_proprietaire", nullable = false)
    private Proprietaire proprietaire;

    @OneToMany(mappedBy = "terrain", fetch = FetchType.LAZY)
    private List<Transaction> transactions;

    @OneToMany(mappedBy = "terrain", fetch = FetchType.LAZY)
    private List<Document> documents;

    @PrePersist
    public void prePersist() {
        if (this.dateEnregistrement == null) {
            this.dateEnregistrement = LocalDate.now();
        }
    }
}
