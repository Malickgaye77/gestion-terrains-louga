package sn.louga.gestionterrains.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sn.louga.gestionterrains.dto.request.RoleRequest;
import sn.louga.gestionterrains.dto.response.RoleResponse;
import sn.louga.gestionterrains.entity.Role;
import sn.louga.gestionterrains.entity.Utilisateur;
import sn.louga.gestionterrains.exception.BusinessException;
import sn.louga.gestionterrains.exception.ResourceNotFoundException;
import sn.louga.gestionterrains.repository.RoleRepository;
import sn.louga.gestionterrains.repository.UtilisateurRepository;
import sn.louga.gestionterrains.service.interfaces.IJournalActiviteService;
import sn.louga.gestionterrains.service.interfaces.IRoleService;
import sn.louga.gestionterrains.service.interfaces.IUtilisateurCourantService;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class RoleServiceImpl implements IRoleService {

    private final RoleRepository roleRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final IUtilisateurCourantService utilisateurCourantService;
    private final IJournalActiviteService journalService;

    @Override
    public RoleResponse creer(RoleRequest request) {
        Utilisateur courant = utilisateurCourantService.exigerAdministrateur();
        if (roleRepository.existsByNomRole(request.getNomRole())) {
            throw new BusinessException("Un rôle avec le nom '" + request.getNomRole() + "' existe déjà.");
        }
        Role role = Role.builder()
                .nomRole(request.getNomRole())
                .description(request.getDescription())
                .build();
        Role saved = roleRepository.save(role);
        journalService.enregistrer("CREATION_ROLE",
                "Rôle créé : " + saved.getNomRole() + " (id " + saved.getIdRole() + ")", courant.getIdUtilisateur());
        return toResponse(saved);
    }

    @Override
    public RoleResponse modifier(Long id, RoleRequest request) {
        Utilisateur courant = utilisateurCourantService.exigerAdministrateur();
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Role", id));
        String ancienNom = role.getNomRole();
        if (!ancienNom.equals(request.getNomRole()) && roleRepository.existsByNomRole(request.getNomRole())) {
            throw new BusinessException("Un rôle avec le nom '" + request.getNomRole() + "' existe déjà.");
        }
        role.setNomRole(request.getNomRole());
        role.setDescription(request.getDescription());
        Role saved = roleRepository.save(role);
        journalService.enregistrer("MODIFICATION_ROLE",
                "Rôle modifié : id " + id + " (ancien nom : " + ancienNom + ", nouveau nom : " + saved.getNomRole() + ")",
                courant.getIdUtilisateur());
        return toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public RoleResponse trouverParId(Long id) {
        return toResponse(roleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Role", id)));
    }

    @Override
    @Transactional(readOnly = true)
    public List<RoleResponse> listerTous() {
        return roleRepository.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public void supprimer(Long id) {
        Utilisateur courant = utilisateurCourantService.exigerAdministrateur();
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Role", id));
        if (utilisateurRepository.existsByRoleIdRole(id)) {
            throw new BusinessException("Suppression impossible : ce rôle est attribué à des utilisateurs.");
        }
        String nom = role.getNomRole();
        roleRepository.delete(role);
        journalService.enregistrer("SUPPRESSION_ROLE",
                "Rôle supprimé : " + nom + " (id " + id + ")", courant.getIdUtilisateur());
    }

    private RoleResponse toResponse(Role role) {
        RoleResponse response = new RoleResponse();
        response.setIdRole(role.getIdRole());
        response.setNomRole(role.getNomRole());
        response.setDescription(role.getDescription());
        return response;
    }
}
