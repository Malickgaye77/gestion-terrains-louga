package sn.louga.gestionterrains.service.interfaces;

import sn.louga.gestionterrains.dto.request.TransactionRequest;
import sn.louga.gestionterrains.dto.response.TransactionResponse;

import java.util.List;

public interface ITransactionService {
    TransactionResponse creer(TransactionRequest request);
    TransactionResponse valider(Long id);
    TransactionResponse rejeter(Long id);
    TransactionResponse trouverParId(Long id);
    List<TransactionResponse> listerTous();
    List<TransactionResponse> listerParProprietaire(Long idProprietaire);
    List<TransactionResponse> listerParTerrain(Long idTerrain);
}
