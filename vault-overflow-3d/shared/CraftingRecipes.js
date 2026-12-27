export const CraftingRecipes = Object.freeze({
  plasma_overcharge: {
    id: 'plasma_overcharge',
    name: 'Plasma Rifle Overcharge',
    category: 'weapons',
    cost: { copper: 4, nuclear: 2 },
    description: '+15 к урону плазменного карабина'
  },
  hex_emitter_mk2: {
    id: 'hex_emitter_mk2',
    name: 'Hex-Emitter Mk.II',
    category: 'weapons',
    cost: { steel: 5, circuits: 2 },
    description: 'Усиливает гексагональный энергощит'
  },
  asic_hash_coprocessor: {
    id: 'asic_hash_coprocessor',
    name: 'ASIC Hash Co-Processor',
    category: 'tinker',
    cost: { circuits: 4, copper: 2 },
    description: 'Ускоряет фоновый PoW-майнинг постов в Pip-Boy'
  },
  robco_relay_terminal: {
    id: 'robco_relay_terminal',
    name: 'RobCo Relay Terminal',
    category: 'tinker',
    cost: { steel: 6, copper: 3, circuits: 2 },
    description: 'Чертёж терминала Vault-Overflow для C.A.M.P.'
  }
});
