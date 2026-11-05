package sn.louga.gestionterrains.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Entity
@Table(name = "proprietaires")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Proprietaire {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idProprietaire;

    @Column(nullable = false, length = 100)
    private String nom;

    @Column(nullable = false, length = 100)
    private String prenom;

    @Column(nullable = false, unique = true, length = 50)
    private String numeroIdentite;

    @Column(length = 20)
    private String telephone;

    @Column(columnDefinition = "TEXT")
    private String adresse;

    @Column(length = 150)
    private String email;

    @OneToMany(mappedBy = "proprietaire", fetch = FetchType.LAZY)
    private List<Terrain> terrains;

    @OneToMany(mappedBy = "proprietaire", fetch = FetchType.LAZY)
    private List<Transaction> transactions;

    @OneToMany(mappedBy = "proprietaire", fetch = FetchType.LAZY)
    private List<Document> documents;
}
