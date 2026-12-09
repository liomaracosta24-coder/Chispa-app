# CHISPA

Aplicación móvil en español para estimular la creatividad de artistas de distintas disciplinas.

## Funciones actuales
- Inicio con accesos a las herramientas principales.
- Generador local de ideas por disciplina y tema; no utiliza IA.
- Retos creativos breves.
- Cuaderno local para guardar ideas y notas.
- Comunidad con registro e inicio de sesión.
- Publicación de fotografías desde cámara o galería.
- Calificaciones de publicaciones.
- Eliminación de cuenta desde Comunidad (requiere desplegar la función de Supabase incluida en este repositorio).

## Tecnología
- Expo SDK 58
- React Native 0.88
- React 19.3
- AsyncStorage 2.2.0
- Supabase Auth, Database, Storage y Edge Functions

## Ejecutar localmente
```bash
npm install
npx expo start
```

## Supabase
- La app utiliza `supabase.js` con la URL del proyecto y una clave publicable. Las claves publicables pueden estar en el cliente; **nunca añadas una service-role/secret key al código de la app**.
- El bucket de imágenes de Comunidad se llama `community`.
- Las tablas usadas por la app son `posts` y `ratings`.
- Para habilitar la eliminación de cuenta, despliega `supabase/functions/delete-user/index.ts` como Edge Function `delete-user`. La función exige JWT y usa la clave administrativa solo en el servidor. Consulta `SUPABASE_ACCOUNT_DELETION_SETUP.md`.

## Privacidad
- La política está en `privacy-policy.html` y `privacy-policy.md`.
- Las instrucciones web de eliminación están en `delete-account.html`.
- Antes de publicar, habilita GitHub Pages para servir estos archivos en URLs públicas, completa el correo de soporte en la ficha de Google Play y revisa que la política coincida con la versión final de la app.

## Publicación
Consulta `RELEASE_CHECKLIST.md`. Tener un perfil EAS de producción no equivale a tener un AAB probado ni a tener aprobación de Google Play.
