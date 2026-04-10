/**
 * Phase 2 — PredictionCard Component
 * Tests spending prediction display with risk levels.
 */

import React from 'react';
import { render } from '@testing-library/react-native';
import PredictionCard from '../../components/PredictionCard';
import { PredictionData } from '../../types';

const makePrediction = (overrides: Partial<PredictionData> = {}): PredictionData => ({
  predictedMonthlySpend: 28000,
  averageDailySpend: 933.33,
  riskScore: 0.93,
  riskLevel: 'MEDIUM',
  ...overrides,
});

describe('PredictionCard', () => {

  describe('rendering', () => {
    it('displays prediction title', () => {
      const { getByText } = render(<PredictionCard data={makePrediction()} />);
      expect(getByText('Spending Prediction')).toBeTruthy();
    });

    it('displays predicted monthly spend', () => {
      const { getByText } = render(<PredictionCard data={makePrediction({ predictedMonthlySpend: 28000, riskLevel: 'LOW', riskScore: 0.5 })} />);
      expect(getByText('Predicted Monthly')).toBeTruthy();
      expect(getByText(/₹28,000\.00/)).toBeTruthy();
    });

    it('displays average daily spend', () => {
      const { getByText } = render(<PredictionCard data={makePrediction({ averageDailySpend: 933.33, riskLevel: 'LOW', riskScore: 0.5 })} />);
      expect(getByText('Avg Daily')).toBeTruthy();
      expect(getByText(/₹933\.33/)).toBeTruthy();
    });
  });

  describe('risk level badge', () => {
    it('displays LOW RISK badge', () => {
      const { getByText } = render(<PredictionCard data={makePrediction({ predictedMonthlySpend: 20000, averageDailySpend: 666.67, riskLevel: 'LOW', riskScore: 0.5 })} />);
      expect(getByText('LOW RISK')).toBeTruthy();
    });

    it('displays MEDIUM RISK badge', () => {
      const { getByText } = render(<PredictionCard data={makePrediction({ riskLevel: 'MEDIUM', riskScore: 0.93 })} />);
      expect(getByText('MEDIUM RISK')).toBeTruthy();
    });

    it('displays HIGH RISK badge', () => {
      const { getByText } = render(<PredictionCard data={makePrediction({ predictedMonthlySpend: 35000, averageDailySpend: 1166.67, riskLevel: 'HIGH', riskScore: 1.2 })} />);
      expect(getByText('HIGH RISK')).toBeTruthy();
    });
  });

  describe('number formatting', () => {
    it('formats large numbers with Indian locale', () => {
      const { getByText } = render(<PredictionCard data={makePrediction({ predictedMonthlySpend: 1234567.89, averageDailySpend: 41152.26, riskLevel: 'HIGH', riskScore: 1.5 })} />);
      expect(getByText(/₹12,34,567\.89/)).toBeTruthy();
      expect(getByText(/₹41,152\.26/)).toBeTruthy();
    });

    it('handles decimal values correctly', () => {
      const { getByText } = render(<PredictionCard data={makePrediction({ predictedMonthlySpend: 28500.50, averageDailySpend: 950.02 })} />);
      expect(getByText(/₹28,500\.50/)).toBeTruthy();
      expect(getByText(/₹950\.02/)).toBeTruthy();
    });
  });
});
