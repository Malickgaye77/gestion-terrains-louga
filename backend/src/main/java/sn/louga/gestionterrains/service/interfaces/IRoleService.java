package sn.louga.gestionterrains.service.interfaces;

import sn.louga.gestionterrains.dto.request.RoleRequest;
import sn.louga.gestionterrains.dto.response.RoleResponse;

import java.util.List;

public interface IRoleService {
    RoleResponse creer(RoleRequest request);
    RoleResponse modifier(Long id, RoleRequest request);
    RoleResponse trouverParId(Long id);
    List<RoleResponse> listerTous();
    void supprimer(Long id);
}
