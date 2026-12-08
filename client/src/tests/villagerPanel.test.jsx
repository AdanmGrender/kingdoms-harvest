// F18 (R8, R-ND9, R-ND10): panel de aldeano con rasgo, lore, estrellas y bonus de oficio.
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';

vi.mock('../services/api', () => ({ default: { get: vi.fn(), post: vi.fn() } }));

import useGameStore from '../store/gameStore';
import VillagerPanel from '../components/overlay/VillagerPanel';

beforeEach(() => {
  vi.clearAllMocks();
  useGameStore.setState({ buildings: [] });
});

describe('VillagerPanel — oficio, rasgo y estrellas (R8)', () => {
  it('muestra rasgo, lore, estrellas y bonus activo de producción', () => {
    render(
      <VillagerPanel
        data={{
          villagerId: 7,
          name: 'Torvin',
          role: 'woodcutter',
          state: 'working',
          hunger: 85,
          happiness: 90,
          stars: 2,
          trait: 'diligent',
          traitName: 'Incansable',
          traitLore: 'Trabaja del alba al toque de queda sin soltar la herramienta.',
          officeBonusPct: 25,
        }}
        onClose={vi.fn()}
      />
    );
    expect(screen.getByTestId('villager-stars')).toHaveTextContent('2/3');
    expect(screen.getByTestId('villager-office-bonus')).toHaveTextContent('+25% producción');
    expect(screen.getByTestId('villager-trait')).toHaveTextContent('Incansable');
    expect(screen.getByTestId('villager-trait')).toHaveTextContent('Trabaja del alba al toque de queda');
  });

  it('degrada sin errores cuando faltan campos F18 (aldeano legacy)', () => {
    render(
      <VillagerPanel
        data={{ villagerId: 8, name: 'Moria', role: 'farmer', state: 'idle' }}
        onClose={vi.fn()}
      />
    );
    expect(screen.getByTestId('villager-stars')).toHaveTextContent('0/3');
    expect(screen.getByTestId('villager-office-bonus')).toHaveTextContent('Sin bonus de oficio');
    expect(screen.queryByTestId('villager-trait')).toBeNull();
  });
});
