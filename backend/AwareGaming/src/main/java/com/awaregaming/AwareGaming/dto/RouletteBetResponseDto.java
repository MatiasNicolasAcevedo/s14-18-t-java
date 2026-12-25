package com.awaregaming.AwareGaming.dto;

/** @param winningAmount lo cobrado, con la apuesta incluida */
public record RouletteBetResponseDto(String result, int newCredit, int winningNumber, String numberColor, int winningAmount) {
}
