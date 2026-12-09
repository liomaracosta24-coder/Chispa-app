# Desplegar la eliminación de cuenta de CHISPA

La función `delete-user` elimina la cuenta autenticada, sus publicaciones, las calificaciones que hizo, las calificaciones de sus publicaciones y las imágenes de esas publicaciones.

## Despliegue
1. Abre el proyecto correcto en Supabase.
2. Entra en **Edge Functions** y selecciona `delete-user`.
3. Abre el editor de código y reemplaza el contenido por el archivo `supabase/functions/delete-user/index.ts` de este repositorio.
4. Pulsa **Deploy updates**.
5. La función utiliza las variables de entorno que Supabase proporciona: `SUPABASE_URL`, `SUPABASE_ANON_KEY` / `SUPABASE_PUBLISHABLE_KEYS` y `SUPABASE_SERVICE_ROLE_KEY` / `SUPABASE_SECRET_KEYS`.
6. No crees claves manuales con nombres que empiecen por `SUPABASE_`. Nunca pongas la clave secreta o de servicio en la app ni en GitHub.
7. Mantén la verificación JWT activada (`verify_jwt = true`).

## Prueba obligatoria
1. Crea una cuenta de prueba en CHISPA.
2. Publica una imagen de prueba y deja una calificación en otra publicación de prueba.
3. En Comunidad, pulsa **Eliminar mi cuenta y mis datos** y confirma.
4. Comprueba en Supabase Auth que la cuenta de prueba ya no existe.
5. Comprueba en las tablas `posts` y `ratings` que no queden filas de esa cuenta ni de sus publicaciones.
6. Comprueba en Storage > `community` que la imagen de prueba haya desaparecido.

No pruebes primero con la cuenta personal que quieras conservar. Si la función devuelve error, no des por eliminada la cuenta; revisa **Edge Functions > delete-user > Logs** antes de repetir.
