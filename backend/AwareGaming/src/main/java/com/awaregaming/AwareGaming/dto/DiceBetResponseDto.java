package com.awaregaming.AwareGaming.dto;

/** @param winningAmount lo cobrado, con la apuesta incluida */
public record DiceBetResponseDto(String result, int newCredit, int dice1, int dice2, int totalDice, int winningAmount) {
}
