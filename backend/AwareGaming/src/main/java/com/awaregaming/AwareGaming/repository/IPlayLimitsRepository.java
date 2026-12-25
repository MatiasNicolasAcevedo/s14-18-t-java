package com.awaregaming.AwareGaming.repository;

import com.awaregaming.AwareGaming.model.PlayLimits;
import org.springframework.data.jpa.repository.JpaRepository;

public interface IPlayLimitsRepository extends JpaRepository<PlayLimits, Integer> {
}
