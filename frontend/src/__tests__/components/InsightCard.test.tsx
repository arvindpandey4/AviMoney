/**
 * Phase 4 — InsightCard Component
 * Tests AI-generated financial insights display.
 */

import React from 'react';
import { render } from '@testing-library/react-native';
import InsightCard from '../../components/InsightCard';
import { AiInsight } from '../../types';

describe('InsightCard', () => {

  describe('rendering', () => {
    it('displays AI Insight title', () => {
      const data: AiInsight = {
        insight: 'Your spending is on track this month.',
        recommendation: 'Keep up the good work!',
      };
      const { getByText } = render(<InsightCard data={data} />);
      expect(getByText('AI Insight')).toBeTruthy();
    });

    it('displays insight message', () => {
      const data: AiInsight = {
        insight: 'You are spending faster than your budget allows.',
        recommendation: 'Try limiting daily expenses.',
      };
      const { getByText } = render(<InsightCard data={data} />);
      expect(getByText('You are spending faster than your budget allows.')).toBeTruthy();
    });

    it('displays recommendation when provided', () => {
      const data: AiInsight = {
        insight: 'Your spending is concentrated in recent days.',
        recommendation: 'Spread expenses more evenly throughout the month.',
      };
      const { getByText } = render(<InsightCard data={data} />);
      expect(getByText('Spread expenses more evenly throughout the month.')).toBeTruthy();
    });

    it('does not display recommendation when not provided', () => {
      const data: AiInsight = {
        insight: 'Your spending is on track.',
      };
      const { getByText, queryByText } = render(<InsightCard data={data} />);
      expect(getByText('Your spending is on track.')).toBeTruthy();
      expect(queryByText('Spread expenses')).toBeNull();
    });
  });

  describe('edge cases', () => {
    it('handles long insight text', () => {
      const data: AiInsight = {
        insight: 'This is a very long insight message that contains multiple sentences and provides detailed analysis of your spending patterns over the past month. It includes various recommendations and observations.',
        recommendation: 'Follow these steps carefully.',
      };
      const { getByText } = render(<InsightCard data={data} />);
      expect(getByText(/This is a very long insight message/)).toBeTruthy();
    });

    it('handles empty recommendation', () => {
      const data: AiInsight = {
        insight: 'Everything looks good.',
        recommendation: '',
      };
      const { getByText } = render(<InsightCard data={data} />);
      expect(getByText('Everything looks good.')).toBeTruthy();
    });
  });
});
