// F15 (R10, R-ND10): chip de pronóstico en OperationsMap.
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';

vi.mock('../services/api', () => ({ default: { get: vi.fn(), post: vi.fn() } }));

import useGameStore from '../store/gameStore';
import OperationsMap from '../components/campaign/OperationsMap';

const NODE_A1N3 = { id: 'a1n3', act: 1, type: 'combat', name: 'Merodeadores del Páramo', status: 'available', isBoss: false };

beforeEach(() => {
  vi.clearAllMocks();
  useGameStore.setState({
    campaignNodes: [NODE_A1N3],
    campaignForecasts: {},
    sweepsLeft: 5,
    loadCampaignMap: vi.fn(),
    loadForecast: vi.fn(),
    enterNode: vi.fn(),
    sweepNode: vi.fn(),
    setOverlay: vi.fn(),
    addNotification: vi.fn(),
  });
});

describe('OperationsMap — chip de pronóstico (R10)', () => {
  it('llama loadForecast para el nodo de combate disponible', () => {
    const loadForecast = vi.fn();
    useGameStore.setState({ loadForecast });
    render(<OperationsMap onClose={vi.fn()} />);
    expect(loadForecast).toHaveBeenCalledWith('a1n3');
  });

  it.each([
    ['ventaja', 'Ventaja'],
    ['parejo', 'Parejo'],
    ['desventaja', 'Desventaja'],
  ])('muestra el chip para verdict=%s sin gradientes ni emojis', (verdict, label) => {
    useGameStore.setState({
      campaignForecasts: { a1n3: { nodeId: 'a1n3', verdict, powerRatio: 1.0, classAdvantage: 'neutral', activeBonuses: [] } },
    });
    render(<OperationsMap onClose={vi.fn()} />);
    const chip = screen.getByTestId('forecast-chip-a1n3');
    expect(chip).toHaveTextContent(label);
    expect(chip.getAttribute('style') || '').not.toMatch(/gradient/i);
  });

  it('refresca loadForecast al reabrir Operaciones aunque ya exista un pronóstico previo en caché', () => {
    const loadForecast = vi.fn();
    useGameStore.setState({
      loadForecast,
      campaignForecasts: { a1n3: { nodeId: 'a1n3', verdict: 'desventaja', powerRatio: 0.5, classAdvantage: 'neutral', activeBonuses: [] } },
    });
    render(<OperationsMap onClose={vi.fn()} />);
    expect(loadForecast).toHaveBeenCalledWith('a1n3');
  });

  it('degrada sin errores cuando aún no hay pronóstico', () => {
    render(<OperationsMap onClose={vi.fn()} />);
    expect(screen.queryByTestId('forecast-chip-a1n3')).toBeNull();
    expect(screen.getByText('Merodeadores del Páramo')).toBeInTheDocument();
  });
});
