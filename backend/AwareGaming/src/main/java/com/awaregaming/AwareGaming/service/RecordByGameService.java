package com.awaregaming.AwareGaming.service;

import com.awaregaming.AwareGaming.dto.RecordByGameResponseDTO;
import com.awaregaming.AwareGaming.model.RecordByGame;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.repository.IRecordByGameRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;


@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class RecordByGameService {

    private final IRecordByGameRepository recordByGameRepository;

    public List<RecordByGameResponseDTO> getUserRecords(User user) {
        return recordByGameRepository.findByUser(user).stream().map(RecordByGameService::toDto).toList();
    }

    public List<RecordByGameResponseDTO> getAllRecords() {
        return recordByGameRepository.findAll().stream().map(RecordByGameService::toDto).toList();
    }

    private static RecordByGameResponseDTO toDto(RecordByGame play) {
        return RecordByGameResponseDTO.builder()
                .fullName(play.getUser().getFirstName() + " " + play.getUser().getLastName())
                .betTypeRoulette(play.getBetTypeRoulette())
                .betAmount(play.getBetAmount())
                .betNumber(play.getBetNumber())
                .winningNumber(play.getWinningNumber())
                .result(play.getResult())
                .build();
    }
}
