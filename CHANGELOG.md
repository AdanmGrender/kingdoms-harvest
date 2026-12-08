# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Una entrada por feature, añadida por el `implementer` al cerrar (`status: done`).
La historia anterior al harness (2026-10-20) está en `git log` y en
`docs/project-spec.md` §14.

## [Unreleased]

### Changed
- Activación del motor de combate v2 (`COMBAT.engineVersion = 2`): todos los combates nuevos de campaña corren con motor v2 (F13), pasivas/estados (F14) y sinergias/pronóstico (F15); runs v1 previos siguen resolviéndose en v1
- Resto de pantallas en estilo B (B4) (`pantallas_b`)

### Fixed
- Textos duplicados y en inglés en menú, operaciones e investigación (`fix_textos_ui`)

### Added
- Aldeanos con oficio (`aldeanos_oficio`): rasgo con lore (`VILLAGER_TRAITS`), estrellas y XP (`035_villager_profession.js`), multiplicador compartido `villagerBonusForBuilding` en `gameTick` e `idleService` (`1.0` sin aldeanos o con oficio incompatible, hasta `+50%` por edificio) y vista de rasgo/estrellas/bonus en `VillagerPanel`
- Sinergias del combate v2 (`combate_sinergias`): triángulo de clases (`warrior > ranger > mage > warrior`, −20% daño recibido), bonus por composición/facción/equipo balanceado (`HERO_FACTIONS`, `COMBAT_SYNERGIES`), apoyo determinista del paladín (`atkUp`), endpoint `GET /api/campaign/forecast/:nodeId` y chip de pronóstico en el mapa de operaciones
- Combate de campaña con la escena B (B2) (`combate_b`)
- Pasivas de héroe y estados con duración en el motor v2: las 18 pasivas pasan de texto a lógica de combate (datos `HERO_PASSIVE_FX`/`COMBAT_FX`), estados `stun`/`burn`/`poison`/`defDown`/`atkDown`/`shield`/`immune` y eventos `passive`/`status`/`dot`/`heal`; el texto `passive` no cambia. Lyra y Finn quedan inertes en campaña hasta que los enemigos tengan `def`/`range` (F15–F17) (`combate_pasivas_estados`)
- Motor de combate v2: DEF, SPD, amenaza, multi-enemigo, log de eventos (`combate_motor_v2`)
- Hub idle — aspecto del edificio por tramo de nivel (B1.3) (`hub_b_tramos_nivel`)
- Spike de dirección de arte B: combate ilustrado grimdark renacentista en Phaser 3 + pipeline de arte IA (`spike_combate_b`)
- Harness SDD (leader / spec_author / implementer / reviewer, `feature_list.json`, `specs/`) adaptado de SSD-HARNESS-TEMPLATE
- Hub idle vivo — escena base ilustrada (`hub_b_escena`): HubSceneB grimdark renacentista por capas, 17 ranuras de edificios, trabajadores y humo animados, ambiente por tormenta, render a resolución de dispositivo; se retira el hub viejo de WorldScene
- Hub idle — recolección como objetos en la escena (B1.2) (`hub_b_recoleccion`)
- Kit de UI e íconos B en todo el chrome React (B3): IM Fell English, tokens `kh-*`, Panel/Button/IconButton/Bar/PortraitRing y hoja de íconos B reemplazando emojis y `grim_icons` (`ui_kit_b`)
- Reporte offline como libro de cuentas del Escribano (B1.4) (`reporte_escribano`)

### Changed
- Lore v2 grimdark renacentista en todos los textos visibles; glosario v1→v2 (`lore_v2`)

### Fixed
- El popup de edificio muestra el nombre real (lore v2) y su nivel máximo (`fix_building_popup_id`)
- Arreglar test preexistente GameHUD Lv5 (`fix_test_gamehud_lv5`)
- Encuadre y alineación de los botones del hub (`fix_botones_hub`)
- HUD y paneles encimados o cortados (`fix_superposiciones_ui`)
- Adaptación de pantalla móvil: corrección de viewport meta, AppFrame, ResizeObserver en Phaser y safe areas (`fix_pantalla_movil`)
