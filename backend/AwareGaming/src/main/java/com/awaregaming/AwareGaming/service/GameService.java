package com.awaregaming.AwareGaming.service;

import com.awaregaming.AwareGaming.model.Game;
import com.awaregaming.AwareGaming.repository.IGameRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import com.awaregaming.AwareGaming.dto.GameRequest;
import com.awaregaming.AwareGaming.exceptions.ApiException;
import java.util.List;

@Service
@RequiredArgsConstructor
public class GameService {

    private final IGameRepository gameRepository;

    public List<Game> getAllGames() {
        return gameRepository.findAll();
    }

    public Game getGameById(Integer id) {
        return gameRepository.findById(id).orElseThrow(() -> ApiException.notFound("No encontramos ese juego"));
    }

    public Game saveGame(GameRequest request) {
        return gameRepository.save(Game.builder()
                .name(request.name()).features(request.features()).rules(request.rules()).build());
    }

    public void deleteGame(Integer id) {
        gameRepository.delete(getGameById(id));
    }
}
