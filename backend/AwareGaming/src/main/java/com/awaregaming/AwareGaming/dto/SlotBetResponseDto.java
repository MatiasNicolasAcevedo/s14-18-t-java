package com.awaregaming.AwareGaming.dto;

import java.util.List;

/** @param winningAmount lo cobrado, con la apuesta incluida */
public record SlotBetResponseDto(String result, int newCredit, List<String> reels, int winningAmount) {
}
