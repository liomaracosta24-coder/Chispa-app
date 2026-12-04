# CHISPA

Aplicación móvil para estimular la creatividad de artistas de distintas disciplinas.

## Funciones de esta primera versión
- Inicio con accesos a las herramientas principales.
- Generador local de ideas por disciplina y tema.
- Retos creativos breves.
- Cuaderno para guardar ideas generadas y notas propias.
- Persistencia local con AsyncStorage: las ideas permanecen en el dispositivo después de cerrar la app.
- Búsqueda, compartir y eliminar ideas guardadas.
- Interfaz en español y navegación inferior.

## Tecnología
- Expo SDK 58
- React Native 0.88
- React 19.3
- AsyncStorage 2.2.0

## Ejecutar
```bash
npm install
npx expo start
```

## Limitaciones conocidas
- El generador funciona sin conexión mediante una biblioteca de consignas; todavía no usa IA ni servicios externos.
- Los datos se guardan únicamente en el dispositivo. No hay cuenta ni sincronización entre teléfonos.
- Antes de publicar, se deben probar builds reales en Android, configurar el icono y los recursos de tienda, publicar una política de privacidad y completar las declaraciones de Google Play.
