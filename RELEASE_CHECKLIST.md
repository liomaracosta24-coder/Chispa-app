# Lista de verificación de lanzamiento — CHISPA

## Código y configuración
- [x] Expo configurado con Android package `com.liomaracosta.chispa`.
- [x] Perfil EAS de producción configurado para generar Android App Bundle (AAB).
- [x] Permisos de cámara y galería declarados con textos explicativos.
- [x] Política de privacidad y página de eliminación añadidas al repositorio.
- [x] Opción de eliminación de cuenta añadida a la interfaz.
- [ ] Desplegar la Edge Function `delete-user` en Supabase y comprobar sus secretos.
- [ ] Habilitar GitHub Pages y verificar las URLs públicas de privacidad y eliminación.
- [ ] Completar el correo de soporte y datos reales del desarrollador.

## Pruebas obligatorias en Android físico
- [ ] Instalar un APK de prueba y revisar que la app abra sin errores.
- [ ] Navegar por Inicio, Comunidad, Ideas, Retos y Cuaderno.
- [ ] Generar ideas de cada disciplina y comprobar variedad.
- [ ] Guardar, buscar, compartir y eliminar ideas del Cuaderno.
- [ ] Crear una cuenta, confirmar correo si está activada la confirmación y volver a iniciar sesión.
- [ ] Tomar una foto y elegir una imagen de la galería.
- [ ] Publicar una imagen y verificar que aparece en otro dispositivo o sesión.
- [ ] Calificar una publicación y comprobar el promedio.
- [ ] Cerrar sesión y comprobar que las funciones privadas solicitan autenticación.
- [ ] Probar la eliminación de cuenta en una cuenta de prueba y confirmar borrado de usuario, publicaciones, calificaciones e imágenes.
- [ ] Revisar comportamiento sin conexión, errores de red, teclado, navegación Android y tamaños de pantalla.

## Recursos y cumplimiento de Google Play
- [ ] Crear icono definitivo de la app y configurar icono adaptativo.
- [ ] Preparar capturas de pantalla, icono de tienda de 512 × 512 px, descripción corta y descripción completa.
- [ ] Publicar política de privacidad en URL pública y añadir la URL de eliminación de cuenta en Play Console.
- [ ] Completar Seguridad de los datos, clasificación de contenido, público objetivo, anuncios y acceso a la app.
- [x] Expo SDK 58 está configurado para target Android API 36 según la referencia oficial de Expo; volver a comprobar el manifiesto del AAB final antes del envío.
- [ ] Confirmar los requisitos de pruebas cerradas aplicables al tipo y antigüedad de la cuenta de desarrollador.

## Build y publicación
- [ ] Ejecutar `npx expo-doctor` y corregir problemas.
- [ ] Generar un build de producción con EAS.
- [ ] Probar el AAB mediante una pista de pruebas internas.
- [ ] Corregir problemas encontrados y volver a probar.
- [ ] Enviar a revisión solo cuando todos los puntos obligatorios estén verificados.

## Datos y límites de esta versión
- El generador usa una biblioteca de consignas; no integra IA.
- El Cuaderno guarda ideas localmente en cada dispositivo y no sincroniza.
- Comunidad procesa correo de cuenta, publicaciones, fotografías, categorías y calificaciones mediante Supabase.
- La eliminación de cuenta requiere que la Edge Function esté desplegada y probada.
