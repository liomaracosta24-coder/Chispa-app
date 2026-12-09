# Desplegar la eliminación de cuenta de CHISPA

La app llama a la función `delete-user`. Esta función elimina la cuenta autenticada, sus publicaciones, las calificaciones que hizo, las calificaciones de sus publicaciones y las imágenes de esas publicaciones.

## Antes de desplegar
1. Abre el proyecto correcto en Supabase.
2. Confirma que el proyecto sea el que usa CHISPA.
3. No compartas claves secretas en el chat ni las pegues en `supabase.js`.

## Despliegue
1. En Supabase, abre **Edge Functions**.
2. Crea una función llamada exactamente `delete-user`.
3. Copia el contenido de `supabase/functions/delete-user/index.ts` del repositorio.
4. Despliega la función.
5. En la configuración de secretos de Edge Functions, confirma que estén disponibles `SUPABASE_URL`, `SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY`. Supabase suele proporcionar variables del proyecto automáticamente. Si falta la clave administrativa, configúrala como secreto del servidor usando la clave de servicio del proyecto. Nunca la pongas en la app ni en GitHub.
6. Mantén la verificación JWT activada. La configuración del repositorio indica `verify_jwt = true`.

## Prueba obligatoria
1. Crea una cuenta de prueba en CHISPA.
2. Publica una imagen de prueba y deja una calificación en otra publicación de prueba.
3. En Comunidad, pulsa **Eliminar mi cuenta y mis datos** y confirma.
4. Comprueba en Supabase Auth que la cuenta de prueba ya no existe.
5. Comprueba en las tablas `posts` y `ratings` que no queden filas de esa cuenta ni de sus publicaciones.
6. Comprueba en Storage > `community` que la imagen de prueba haya desaparecido.

No pruebes primero con la cuenta personal que quieras conservar. Si la función devuelve error, no des por eliminada la cuenta; revisa los registros de la función y las tablas/archivos antes de repetir.
