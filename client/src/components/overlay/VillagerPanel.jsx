/**
 * VillagerPanel: Shows selected villager info and assignment controls.
 */
import { useState } from 'react';
import useGameStore from '../../store/gameStore';
import api from '../../services/api';
import SpriteIcon from '../ui/SpriteIcon';

const ROLE_LABELS = {
  farmer: { icon: 'wheat', label: 'Granjero' },
  woodcutter: { icon: 'wood', label: 'Leñador' },
  miner: { icon: 'iron', label: 'Minero' },
  soldier: { icon: 'sword', label: 'Soldado' },
  merchant: { icon: 'gold', label: 'Mercader' },
  builder: { icon: 'hammer', label: 'Constructor' },
};

const BUILDING_NAMES = {
  farm_plot: 'Parcela',
  barn: 'Granero',
  mill: 'Molino',
  wall: 'Muralla',
  tower: 'Torre',
  barracks: 'Cuartel',
  tavern: 'Taberna',
  market: 'Mercado',
  throne_room: 'Sala del Trono',
  library: 'Biblioteca',
  stable: 'Establos',
  smithy: 'Herrería',
  sawmill: 'Serrería',
  trap: 'Trampa',
  embassy: 'Embajada',
};

const STATE_LABELS = {
  idle: { icon: 'moon', label: 'Inactivo' },
  walking_to_work: { icon: 'speedup', label: 'Caminando' },
  working: { icon: 'gear', label: 'Trabajando' },
  resting: { icon: 'moon', label: 'Descansando' },
  sleeping: { icon: 'moon', label: 'Durmiendo' },
  hungry: { icon: 'bread', label: 'Hambriento' },
};

export default function VillagerPanel({ data, onClose }) {
  const buildings = useGameStore((s) => s.buildings) || [];
  const [assigning, setAssigning] = useState(false);

  const role = ROLE_LABELS[data.role] || { icon: 'crown', label: data.role };
  const state = STATE_LABELS[data.state] || { icon: 'exclamation', label: data.state || 'idle' };
  const hunger = data.hunger ?? 100;
  const happiness = data.happiness ?? 100;
  const stars = Math.max(0, Math.min(3, Number(data.stars) || 0));
  const officeBonusPct = Number(data.officeBonusPct) || 0;
  const traitName = data.traitName || null;
  const traitLore = data.traitLore || null;

  const handleAssign = async (buildingId) => {
    try {
      await api.post('/villagers/assign', { villagerId: data.villagerId, buildingId });
      setAssigning(false);
    } catch (err) {
      console.error('Error assigning villager:', err);
    }
  };

  const handleUnassign = async () => {
    try {
      await api.post('/villagers/unassign', { villagerId: data.villagerId });
    } catch (err) {
      console.error('Error unassigning villager:', err);
    }
  };

  return (
    <div
      className="mx-2 mb-2 p-4 rounded-t-xl"
      style={{ background: 'rgba(51, 47, 43, 0.95)', border: '1px solid rgba(255, 215, 0, 0.3)' }}
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-3">
        <h3
          className="text-yellow-400 text-sm font-bold font-display" >
          <SpriteIcon name={role.icon} size={28} /> {data.name || 'Aldeano'}
        </h3>
        <button onClick={onClose} className="text-gray-400 hover:text-white text-lg px-2">
          ✕
        </button>
      </div>

      {/* Info grid */}
      <div className="grid grid-cols-2 gap-2 text-xs mb-3">
        <div className="text-gray-400">
          Rol: <span className="text-white">{role.label}</span>
        </div>
        <div className="text-gray-400">
          Estado: <span className="text-white"><SpriteIcon name={state.icon} size={28} /> {state.label}</span>
        </div>
        <div className="text-gray-400" data-testid="villager-stars">
          Estrellas: <span className="text-amber-300">{stars}/3</span>
        </div>
        <div className="text-gray-400" data-testid="villager-office-bonus">
          Oficio:{' '}
          <span className={officeBonusPct > 0 ? 'text-emerald-300 font-semibold' : 'text-stone-400'}>
            {officeBonusPct > 0 ? `+${officeBonusPct}% producción` : 'Sin bonus de oficio'}
          </span>
        </div>
      </div>

      {/* Rasgo y lore */}
      {(traitName || traitLore) && (
        <div className="mb-3 px-2.5 py-2 rounded bg-stone-900/70 border border-stone-700/60 text-xs" data-testid="villager-trait">
          {traitName && (
            <div className="text-amber-200 font-semibold">{traitName}</div>
          )}
          {traitLore && (
            <p className="text-stone-300 italic mt-0.5">{traitLore}</p>
          )}
        </div>
      )}

      {/* Stats bars */}
      <div className="space-y-1 mb-3">
        <StatBar label="Hambre" value={hunger} color="bg-orange-500" icon="bread" />
        <StatBar label="Felicidad" value={happiness} color="bg-pink-500" icon="bread" />
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        {!assigning ? (
          <>
            <button
              className="flex-1 bg-stone-700 hover:bg-stone-600 border border-yellow-700/50 text-white text-xs px-3 py-2 rounded"
              onClick={() => setAssigning(true)}
            >
              Asignar a edificio
            </button>
            <button
              className="flex-1 bg-gray-700 hover:bg-gray-600 text-white text-xs px-3 py-2 rounded"
              onClick={handleUnassign}
            >
              Desasignar
            </button>
          </>
        ) : (
          <div className="w-full">
            <p className="text-gray-400 text-xs mb-2">Selecciona un edificio:</p>
            <div className="grid grid-cols-2 gap-1 max-h-24 overflow-y-auto">
              {buildings.length > 0 ? (
                buildings.map((b) => (
                  <button
                    key={b.id}
                    className="bg-gray-700 hover:bg-gray-600 text-white text-xs px-2 py-1 rounded truncate"
                    onClick={() => handleAssign(b.id)}
                  >
                    {BUILDING_NAMES[b.building_id || b.buildingId] || (b.building_id || b.buildingId)}
                  </button>
                ))
              ) : (
                <p className="text-gray-500 text-xs col-span-2">No hay edificios disponibles</p>
              )}
            </div>
            <button
              className="mt-2 text-gray-400 hover:text-white text-xs"
              onClick={() => setAssigning(false)}
            >
              Cancelar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function StatBar({ label, value, color, icon }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs"><SpriteIcon name={icon} size={28} /></span>
      <span className="text-gray-400 text-[10px] w-16 shrink-0">{label}</span>
      <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all`}
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        />
      </div>
      <span className="text-gray-400 text-xs w-8 text-right">{value}%</span>
    </div>
  );
}
