# PotencIA — gimnasio y deporte

App hermana de NutrIA (`../bitacora-calorica-netlify`). Mismo login de Google y mismo Supabase.

## Quién escribe qué (tabla `user_data`, columna `domain`)
| Bloque | Lo escribe | Lo lee |
|---|---|---|
| `gym` (ejercicios, rutinas, sesiones de deporte con kcal) | PotencIA | NutrIA (suma las kcal al balance) |
| `sports` (perfiles, partidos, entrenamientos) | PotencIA | — |
| `sportMedia` (fotos de deportes) | PotencIA | — |
| `nutrition`, `photos` | NutrIA | PotencIA lee solo peso y foto de perfil |
| `integrations` (Whoop, notificaciones push) | NutrIA | PotencIA lee los workouts de Whoop para vincular |

Nunca dos apps escriben el mismo bloque (cada app lo bloquea en `persistDomain`).

## Deploy
Sitio estático en Netlify (`potencia-ia`), base directory `potencia`. No tiene funciones propias:
usa `ai` y `club-search` de nutrym.netlify.app, así que no necesita variables de entorno.
