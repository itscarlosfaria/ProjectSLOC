# Hardware Bill of Materials

Standalone solar-powered emergency vehicle detection unit with built-in cellular (SIM).

## Components

| # | Component | Spec / notes | Approx. price |
|---|-----------|--------------|---------------|
| 1 | Main processor board | Raspberry Pi Zero 2 W or similar low-power SBC with built-in Wi‑Fi/Bluetooth | ~$15–20 |
| 2 | Cellular modem with SIM slot | 4G LTE HAT or USB modem compatible with the board, or an LTE-enabled module | ~$30–50 |
| 3 | IoT SIM card | Data-only plan (~$1–3/month per device); one-time card cost | ~$5 initial |
| 4 | Camera module | Small OV5647 or similar board-compatible camera | ~$10–15 |
| 5 | Microphone | USB or I2S MEMS mic for siren detection | ~$5–10 |
| 6 | GPS module | UART or USB GPS receiver | ~$10–15 |
| 7 | Solar panel | Small 5–6 W panel | ~$15–20 |
| 8 | Battery | LiPo or LiFePO4 with charge controller, sized for overnight operation | ~$15–25 |
| 9 | Charge controller / power management | Regulates solar input to battery and board | ~$5–10 |
| 10 | Enclosure | Weatherproof IP65 (or better) box for outdoor mounting | ~$10–15 |
| 11 | Mounting hardware | Brackets, screws, cable glands | ~$5 |
| 12 | Wiring and connectors | Jumper wires, USB cables, antenna cables | ~$5 |

## Estimated total per unit

**About $130–$195** — targeting **~$150 per unit** depending on modem choice and battery size.

## Notes

- Prototype phase can start with just the **processor, camera, mic, and GPS** on the existing **laptop Stage 1** setup before committing to the full solar + cellular build.
- Cellular modem and IoT SIM are the largest cost swing; validate detection accuracy first, then lock the LTE/power stack.
- Prices are approximate retail / hobby-kit ranges and will vary by supplier and region.
