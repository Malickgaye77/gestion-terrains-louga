package sn.louga.gestionterrains.entity;

import jakarta.persistence.*;
import lombok.*;
import sn.louga.gestionterrains.enums.StatutTransaction;
import sn.louga.gestionterrains.enums.TypeTransaction;

import java.time.LocalDate;

@Entity
@Table(name = "transactions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idTransaction;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private TypeTransaction typeTransaction;

    @Column(nullable = false)
    private LocalDate dateTransaction;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatutTransaction statut;

    @Column(columnDefinition = "TEXT")
    private String observation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_proprietaire", nullable = false)
    private Proprietaire proprietaire;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_terrain", nullable = false)
    private Terrain terrain;

    @PrePersist
    public void prePersist() {
        if (this.dateTransaction == null) {
            this.dateTransaction = LocalDate.now();
        }
        if (this.statut == null) {
            this.statut = StatutTransaction.EN_COURS;
        }
    }
}
