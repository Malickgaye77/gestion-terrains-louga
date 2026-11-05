package sn.louga.gestionterrains.entity;

import jakarta.persistence.*;
import lombok.*;
import sn.louga.gestionterrains.enums.TypeDocument;

import java.time.LocalDate;

@Entity
@Table(name = "documents")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Document {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idDocument;

    @Column(nullable = false, length = 200)
    private String nomDocument;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private TypeDocument typeDocument;

    @Column(nullable = false)
    private LocalDate dateAjout;

    @Column(columnDefinition = "TEXT")
    private String cheminFichier;

    @Column(columnDefinition = "TEXT")
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_terrain", nullable = false)
    private Terrain terrain;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_proprietaire", nullable = false)
    private Proprietaire proprietaire;

    @PrePersist
    public void prePersist() {
        if (this.dateAjout == null) {
            this.dateAjout = LocalDate.now();
        }
    }
}
