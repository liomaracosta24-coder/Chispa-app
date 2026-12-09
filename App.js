import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Linking, Modal, Platform, SafeAreaView, ScrollView, Share, StatusBar, StyleSheet, Text, TextInput, Image, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from './supabase';

const STORAGE_KEY = '@chispa/ideas/v1';
const POSTS_KEY = '@chispa/community/posts/v1';
const CATEGORIES = ['Todas','Dibujo','Pintura','Música','Escritura','Fotografía','Diseño','Danza','Teatro','Artesanía','Digital','Tatuador'];
const PROMPTS = {
  Dibujo: [
    'Diseña una estación de tren para viajeros que se desplazan entre recuerdos; incluye señales, arquitectura y un detalle imposible.',
    'Dibuja una criatura que haya evolucionado para vivir dentro de una lámpara antigua. Muestra cómo se alimenta y se protege.',
    'Convierte el plano de tu barrio en un mapa fantástico donde cada calle representa una emoción distinta.',
    'Haz un retrato de alguien usando únicamente objetos que encontrarías en sus bolsillos, sin dibujar su rostro.',
    'Ilustra el mismo árbol en cuatro estaciones, pero cambia también la gravedad, la hora y el estado de ánimo.',
    'Diseña un envase para vender silencio en una ciudad ruidosa; debe comunicar qué contiene sin usar palabras.',
    'Dibuja una casa construida por alguien que le teme a las esquinas. Resuelve su interior y su fachada.',
    'Crea un bestiario de tres animales imaginarios: uno del desierto, uno del océano y uno de los tejados.',
    'Representa una discusión entre el sol y la luna como si fueran dos edificios que comparten una pared.',
    'Dibuja una escena cotidiana vista desde el interior de una máquina expendedora.',
    'Diseña un vehículo para cruzar un pantano de nubes; muestra una vista lateral y tres detalles funcionales.',
    'Haz una ilustración usando solo sombras proyectadas: el objeto que las produce nunca debe aparecer.'
  ],
  Pintura: [
    'Pinta el olor de una panadería a las cinco de la mañana sin incluir pan, hornos ni personas.',
    'Crea un paisaje de un lugar real de tu ciudad, pero como se vería cien años después de quedar abandonado.',
    'Representa los celos con una paleta de colores que normalmente asociarías con la ternura.',
    'Pinta una tormenta desde el punto de vista de una planta pequeña que crece entre el cemento.',
    'Haz una naturaleza muerta con cinco objetos que cuenten una historia de viaje sin mostrar maletas.',
    'Crea dos versiones del mismo paisaje: una recordada con cariño y otra recordada con resentimiento.',
    'Pinta el sonido de un mercado concurrido usando manchas, ritmo y contraste, sin figuras reconocibles.',
    'Imagina un océano suspendido sobre una ciudad; decide qué refleja el agua y qué cae de ella.',
    'Haz una obra monocromática donde la textura sugiera tres materiales distintos.',
    'Pinta una habitación justo después de que alguien recibió una noticia que le cambió la vida.',
    'Combina una técnica clásica con una superficie inesperada y deja que el material participe en la composición.',
    'Representa el paso de una semana en un solo lienzo, sin escribir días ni fechas.'
  ],
  Música: [
    'Compón una pieza de 45 segundos que empiece como una canción de cuna y termine como música de persecución.',
    'Crea un ritmo usando únicamente sonidos grabados en tu cocina; conviértelos en una base bailable.',
    'Escribe una letra en la que el narrador sea una ciudad que extraña a quienes se fueron.',
    'Compón una melodía de cinco notas que cambie de significado al modificar el acompañamiento.',
    'Haz una canción donde el estribillo tenga una sola frase, pero cada repetición revele algo distinto.',
    'Mezcla un ritmo tradicional de tu región con una textura electrónica futurista sin borrar su identidad.',
    'Crea la banda sonora de una escena en la que alguien espera una llamada que nunca llega.',
    'Diseña una intro musical para un personaje: debe revelar su personalidad antes de que hable.',
    'Escribe un tema usando una conversación escuchada en un lugar público como punto de partida, cambiando todos los datos personales.',
    'Graba tres sonidos cotidianos y conviértelos en una melodía reconocible sin usar instrumentos convencionales.',
    'Compón una pieza que alterne compases tranquilos y explosiones breves de energía.',
    'Crea dos finales para la misma canción: uno que cierre la historia y otro que deje una pregunta.'
  ],
  Escritura: [
    'Escribe una historia de máximo 300 palabras en la que el personaje principal recibe una factura por algo que todavía no ha hecho.',
    'Cuenta una ruptura amorosa desde el punto de vista de una planta que ambos cuidaban.',
    'Escribe una escena de misterio donde la pista decisiva sea un sonido que deja de escucharse.',
    'Inventa el anuncio clasificado de un objeto mágico usado, incluyendo defectos y una razón sospechosa para venderlo.',
    'Narra el mismo encuentro en dos versiones: lo que ocurrió y lo que cada persona cree que ocurrió.',
    'Escribe una carta que un edificio antiguo le deja a la persona que lo va a demoler.',
    'Crea un diálogo entre dos desconocidos atrapados en un ascensor; ninguno puede mencionar por qué está allí.',
    'Escribe el primer párrafo de una novela cuyo protagonista acaba de descubrir que su sombra tiene otro dueño.',
    'Describe un recuerdo feliz sin usar adjetivos emocionales ni nombrar a las personas que aparecen.',
    'Inventa tres titulares de periódico para el mismo acontecimiento: uno optimista, uno alarmista y uno absurdo.',
    'Escribe una microhistoria que comience con una mentira pequeña y termine con una decisión irreversible.',
    'Crea un menú de restaurante ficticio donde cada plato esconde una pista sobre la historia del lugar.'
  ],
  Fotografía: [
    'Construye una serie de cinco fotos sobre la vida secreta de un objeto que normalmente nadie mira.',
    'Fotografía un lugar conocido de tu zona de modo que parezca pertenecer a otro planeta; evita filtros obvios.',
    'Haz un retrato sin mostrar el rostro: cuenta quién es la persona mediante sus manos, ropa y entorno.',
    'Crea una secuencia de tres imágenes donde una pequeña modificación transforme por completo la historia.',
    'Busca reflejos en ventanas, charcos o metal y fotografía una escena con dos realidades superpuestas.',
    'Documenta un color específico durante una caminata; cada foto debe mostrarlo en un contexto diferente.',
    'Fotografía el movimiento de algo lento como si fuera una escena de acción.',
    'Crea una portada editorial para una revista imaginaria usando luz natural y un solo objeto.',
    'Haz una foto nocturna que transmita seguridad en vez de misterio, usando fuentes de luz disponibles.',
    'Cuenta una historia de ausencia fotografiando únicamente los rastros que alguien dejó.',
    'Realiza un bodegón con objetos baratos y logra que parezca una campaña de lujo mediante luz y encuadre.',
    'Fotografía una textura tan de cerca que resulte difícil reconocer el material.'
  ],
  Diseño: [
    'Diseña la identidad visual de un servicio que alquila plantas para reuniones importantes: logo, paleta y una pieza promocional.',
    'Crea un cartel para un festival de sonidos de la ciudad; la tipografía debe comportarse como una onda sonora.',
    'Rediseña la señalización de un hospital para que sea comprensible incluso para alguien que no sabe leer.',
    'Diseña el empaque de un producto que no debería existir, como paraguas para peces o perfume para fantasmas.',
    'Crea una portada de álbum para una banda ficticia cuyo género musical cambia cada canción.',
    'Diseña una app para compartir herramientas entre vecinos; resuelve la pantalla principal y el flujo de préstamo.',
    'Haz una composición tipográfica que comunique velocidad usando solo letras, espacio y escala.',
    'Diseña una marca para una cafetería que solo abre cuando llueve; evita los clichés de tazas y gotas.',
    'Crea un afiche cultural con una jerarquía clara usando únicamente dos colores y tres tamaños de texto.',
    'Diseña una colección de tres pictogramas para explicar una tarea compleja sin palabras.',
    'Transforma un objeto cotidiano en una pieza de diseño inclusivo para personas con distintas capacidades.',
    'Crea un sistema visual para una biblioteca de cosas perdidas: etiquetas, categorías y una tarjeta de devolución.'
  ],
  Danza: [
    'Crea una secuencia de ocho movimientos inspirada en cómo una hoja cae, rebota y queda atrapada en una corriente de aire.',
    'Baila una conversación sin palabras: un cuerpo pregunta, el otro evade y ambos llegan a un acuerdo.',
    'Construye una coreografía que empiece ocupando muy poco espacio y termine usando todo el escenario.',
    'Traduce tres texturas —arena, vidrio y tela mojada— en movimientos con distintas calidades.',
    'Crea una pieza donde el silencio tenga tanto peso como la música; decide cuándo detenerte por completo.',
    'Repite una frase de movimiento cuatro veces y cambia cada vez la intención: miedo, orgullo, humor y alivio.',
    'Diseña un solo inspirado en una máquina que intenta aprender a bailar como una persona.',
    'Usa una silla como único compañero escénico y cuenta una despedida sin sentarte en ella.',
    'Crea una secuencia para dos personas que nunca se miran directamente, pero siempre responden al movimiento de la otra.',
    'Interpreta el crecimiento de una ciudad desde un terreno vacío hasta convertirse en un lugar saturado.',
    'Baila una emoción que cambia gradualmente, sin recurrir a gestos faciales evidentes.',
    'Crea una coreografía de 30 segundos que pueda hacerse en un espacio muy pequeño.'
  ],
  Teatro: [
    'Improvisa una escena donde dos personas intentan vender el mismo objeto, pero cada una cree que sirve para algo distinto.',
    'Interpreta a alguien que recibe una noticia extraordinaria y debe fingir que todo sigue normal durante una reunión.',
    'Crea un monólogo de un personaje que está a punto de pedir perdón, pero se distrae con detalles absurdos.',
    'Representa una entrevista de trabajo para un puesto que todavía no ha sido inventado.',
    'Escribe e interpreta una escena muda donde el público entienda quién tiene el poder sin que nadie toque a nadie.',
    'Crea tres personajes que describen el mismo lugar y revelan, sin querer, sus propios secretos.',
    'Improvisa una discusión entre el presente y el futuro de una misma persona.',
    'Interpreta a un guía turístico que conoce perfectamente un sitio ficticio y oculta un detalle importante.',
    'Haz una escena donde el objeto más importante nunca entra en escena, pero todos reaccionan a él.',
    'Crea un personaje a partir de un hábito físico pequeño y deja que ese hábito cambie durante la escena.',
    'Representa una negociación entre dos emociones que comparten el mismo cuerpo.',
    'Escribe una escena de 60 segundos que termine con una pregunta que cambie el sentido de todo lo anterior.'
  ],
  Artesanía: [
    'Construye una lámpara pequeña con materiales reutilizados; la forma debe proyectar una sombra reconocible en la pared.',
    'Crea un contenedor para guardar recuerdos que no sea una caja ni tenga tapa convencional.',
    'Diseña un accesorio portátil inspirado en la arquitectura de una casa de tu región.',
    'Transforma retazos, cables o envases en una pieza que tenga una función útil y una historia visual.',
    'Crea una miniatura de un puesto de mercado con al menos cinco detalles hechos a mano.',
    'Diseña una pieza textil que cambie de aspecto al doblarse, girarse o ponerse a contraluz.',
    'Construye un objeto para organizar algo que normalmente se pierde en casa; prueba su uso real.',
    'Crea una escultura articulada que pueda adoptar tres posturas diferentes sin desmontarse.',
    'Haz una joya inspirada en una forma microscópica: una célula, un cristal o una estructura vegetal.',
    'Repara un objeto roto de manera visible y convierte la reparación en el detalle más atractivo.',
    'Crea una máscara que represente un oficio, no una emoción ni un animal.',
    'Diseña un objeto ceremonial para celebrar un logro cotidiano, como terminar una tarea difícil.'
  ],
  Digital: [
    'Crea una criatura 3D que parezca diseñada por una civilización que nunca ha visto animales terrestres.',
    'Diseña una interfaz para una app que ayuda a recordar sueños; muestra cómo se guarda y se conecta un recuerdo.',
    'Haz un póster digital mezclando fotografía urbana, tipografía experimental y un elemento dibujado a mano.',
    'Crea un escenario de videojuego donde el jugador resuelve problemas cambiando la iluminación, no recogiendo objetos.',
    'Reinterpreta una leyenda local como una portada de ciencia ficción sin perder sus símbolos esenciales.',
    'Diseña tres iconos para acciones abstractas: sospechar, reconciliarse y empezar de nuevo.',
    'Crea un bucle animado de seis segundos donde un objeto cotidiano se transforma siguiendo una lógica imposible.',
    'Diseña una criatura para un videojuego y presenta su silueta, paleta, habilidad y punto débil.',
    'Convierte un error visual o glitch en el recurso principal de una composición editorial.',
    'Crea una escena futurista donde la tecnología sea discreta y la naturaleza domine el espacio.',
    'Diseña una colección de stickers con un personaje que exprese emociones complejas sin usar texto.',
    'Haz una ilustración digital limitada a cuatro capas y explica visualmente qué aporta cada una.'
  ],
  Tatuador: [
    'Diseña una pieza para antebrazo que conecte tres etapas de una vida mediante una sola línea continua; define inicio, recorrido y cierre.',
    'Crea un diseño ornamental para hombro y clavícula que siga la anatomía y deje zonas de piel respirar.',
    'Reinterpreta un animal protector de tu región en blackwork, evitando el diseño literal o de catálogo.',
    'Diseña un tatuaje botánico donde las raíces formen discretamente una constelación; presenta versión vertical y circular.',
    'Crea una composición japonesa original con un elemento principal, dos secundarios y un fondo que dé movimiento.',
    'Diseña una pieza minimalista sobre la idea de volver a empezar, sin usar flechas, relojes ni frases.',
    'Convierte una herramienta de un oficio en un símbolo personal; resuelve el diseño para muñeca y pantorrilla.',
    'Crea un diseño ornamental inspirado en patrones arquitectónicos del Caribe colombiano, sin copiar motivos sagrados o tradicionales específicos.',
    'Diseña una manga conceptual que una agua, viento y roca mediante transiciones de textura, no mediante tres dibujos separados.',
    'Haz tres propuestas de tatuaje para el mismo concepto: fine line, grabado y neo tradicional; conserva la idea pero cambia el lenguaje.',
    'Diseña una pieza pequeña que funcione bien a largo plazo: silueta clara, espacios abiertos y detalle adaptado al tamaño.',
    'Crea un diseño de lettering donde la forma de las letras refleje el significado de una sola palabra original.',
    'Diseña un tatuaje para espalda alta que use simetría imperfecta y se adapte al movimiento de los omóplatos.',
    'Reimagina un amuleto ficticio como tatuaje geométrico; explica qué representa cada forma sin añadir texto al diseño.'
  ],
  Todas: [
    'Inventa un objeto que resuelva una molestia cotidiana que la gente ya normalizó. Dibuja cómo funciona y quién lo necesitaría.',
    'Crea una obra que solo pueda entenderse desde dos puntos de vista distintos; decide qué cambia al moverse el espectador.',
    'Elige un recuerdo de infancia y conviértelo en algo que no sea una ilustración literal: producto, sonido, escena o símbolo.',
    'Diseña una experiencia para alguien que tiene diez minutos libres y necesita recuperar la curiosidad.',
    'Combina dos elementos que no suelen convivir —por ejemplo, coral y maquinaria— y construye una historia visual coherente.',
    'Crea una pieza a partir de una noticia local, pero céntrate en una consecuencia humana pequeña que casi nadie comenta.',
    'Imagina un oficio que existirá dentro de cien años y crea una herramienta, uniforme o anuncio para esa profesión.',
    'Representa una contradicción personal usando dos materiales, estilos o lenguajes que parezcan incompatibles.',
    'Crea una obra que cambie según la hora del día o la luz que recibe; planifica sus dos versiones.',
    'Inventa una tradición para celebrar algo que normalmente pasa desapercibido y diseña su símbolo principal.',
    'Cuenta una historia sin mostrar protagonistas: utiliza únicamente huellas, objetos desplazados y cambios en el entorno.',
    'Diseña una solución creativa para un problema real de tu barrio usando materiales o recursos que ya existan allí.',
    'Haz una versión amable de algo que normalmente produce miedo y una versión inquietante de algo que suele dar tranquilidad.',
    'Crea una colección de tres piezas conectadas por una regla secreta que el público pueda descubrir.',
    'Elige una palabra difícil de representar y tradúcela a una forma, un ritmo, una textura o un movimiento.',
    'Imagina que un objeto común tiene una función oculta y crea las pruebas que convencerían a alguien de que es verdad.'
  ]
};
const EXERCISES = [
  {title:'Creación sin juicio',time:'5 min',body:'Crea durante cinco minutos sin borrar, corregir ni juzgar. La meta es avanzar, no lograr una obra perfecta.'},
  {title:'Cambio de perspectiva',time:'7 min',body:'Elige un objeto cercano e imagina cómo lo vería un niño, un gigante y alguien del futuro. Crea desde una de esas miradas.'},
  {title:'Restricción creativa',time:'10 min',body:'Crea algo usando solo tres elementos, tres colores o tres sonidos. Una limitación puede abrir caminos nuevos.'},
  {title:'Asociaciones inesperadas',time:'5 min',body:'Escribe cinco palabras al azar y conecta al menos tres en una sola idea u obra.'},
  {title:'Copia para transformar',time:'10 min',body:'Observa una obra que admires. No la copies: identifica un recurso que te guste y úsalo para crear algo completamente distinto.'},
  {title:'Una idea, tres versiones',time:'10 min',body:'Toma una idea sencilla y haz tres versiones: una exagerada, una minimalista y una imposible.'}
];

export default function App() {
  const [page,setPage] = useState('Inicio');
  const [category,setCategory] = useState('Todas');
  const [brief,setBrief] = useState('');
  const [result,setResult] = useState('');
  const [resultCategory,setResultCategory] = useState('Todas');
  const [saved,setSaved] = useState([]);
  const [note,setNote] = useState('');
  const [search,setSearch] = useState('');
  const [exerciseIndex,setExerciseIndex] = useState(0);
  const [loading,setLoading] = useState(true);
  const [storageError,setStorageError] = useState(false);
  const [posts,setPosts] = useState([]);
  const [postImage,setPostImage] = useState(null);
  const [postImageBase64,setPostImageBase64] = useState(null);
  const [postImageMime,setPostImageMime] = useState('image/jpeg');
  const [postCaption,setPostCaption] = useState('');
  const [postCategory,setPostCategory] = useState('Dibujo');
  const [session,setSession] = useState(null);
  const [authBusy,setAuthBusy] = useState(false);
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [authMode,setAuthMode] = useState('login');
  const [authMessage,setAuthMessage] = useState('');
  const [communityLoading,setCommunityLoading] = useState(false);
  const [notice,setNotice] = useState(null);
  const [deleteConfirm,setDeleteConfirm] = useState(false);
  const [deletingAccount,setDeletingAccount] = useState(false);
  const showNotice = (title,message) => setNotice({title,message});

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({data:{session:currentSession}}) => {
      if(mounted) setSession(currentSession);
    }).catch(() => {});
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,currentSession) => {
      setSession(currentSession);
    });
    return () => { mounted = false; subscription.unsubscribe(); };
  }, []);

  const authenticate = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if(!cleanEmail || !password) { showNotice('Faltan datos','Escribe tu correo y contraseña.'); return; }
    if(password.length < 6) { showNotice('Contraseña corta','Usa al menos 6 caracteres.'); return; }
    setAuthBusy(true); setAuthMessage('');
    try {
      const response = authMode === 'signup'
        ? await supabase.auth.signUp({email:cleanEmail,password})
        : await supabase.auth.signInWithPassword({email:cleanEmail,password});
      if(response.error) throw response.error;
      if(authMode === 'signup' && !response.data.session) {
        setAuthMessage('Cuenta creada. Revisa tu correo para confirmar el registro y luego inicia sesión.');
      } else {
        setAuthMessage('Sesión iniciada correctamente.');
      }
    } catch(error) {
      setAuthMessage(error.message || 'No se pudo completar el acceso.');
    } finally { setAuthBusy(false); }
  };

  const deleteAccount = async () => {
    if(!session) return;
    setDeletingAccount(true);
    try {
      const {error} = await supabase.functions.invoke('delete-user');
      if(error) {
        let message = error.message || 'Error al llamar al servidor.';
        try {
          const payload = await error.context?.json();
          if(payload?.detail) message = payload.detail;
          else if(payload?.error) message = payload.error;
        } catch(parseError) {
          console.warn('No se pudo leer el detalle de la respuesta de delete-user.', parseError);
        }
        throw new Error(message);
      }
      await supabase.auth.signOut();
      setSession(null);
      setPassword('');
      setEmail('');
      setAuthMessage('');
      setDeleteConfirm(false);
      showNotice('Cuenta eliminada','Tu cuenta, publicaciones, calificaciones e imágenes asociadas fueron eliminadas.');
    } catch(error) {
      showNotice('No se pudo eliminar la cuenta',error.message || 'Inténtalo de nuevo o contacta al soporte.');
    } finally {
      setDeletingAccount(false);
    }
  };

  const loadCommunity = async () => {
    setCommunityLoading(true);
    try {
      const {data,error} = await supabase.from('posts')
        .select('id,user_id,image_path,caption,category,created_at,ratings(id,user_id,score)')
        .order('created_at',{ascending:false});
      if(error) throw error;
      const visiblePosts = await Promise.all((data || []).map(async post => {
        let image = null;
        let imageFallback = null;
        if (post.image_path) {
          const storage = supabase.storage.from('community');
          const storedPath = String(post.image_path);
          image = (storedPath.startsWith('https://') || storedPath.startsWith('http://'))
            ? storedPath
            : storage.getPublicUrl(storedPath).data.publicUrl;
          const {data:signedData} = await storage.createSignedUrl(storedPath,3600);
          imageFallback = signedData?.signedUrl || null;
        }
        return {...post,image,imageFallback,ratings:post.ratings || []};
      }));
      setPosts(visiblePosts);
    } finally { setCommunityLoading(false); }
  };

  useEffect(() => {
    loadCommunity().catch(error => showNotice('Comunidad','No se pudieron cargar las publicaciones. Inténtalo de nuevo.'));
  },[session]);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY).then(raw => {
      if (!active) return;
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSaved(parsed);
      }
    }).catch(() => { if(active) setStorageError(true); })
      .finally(() => { if(active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (loading) return;
    AsyncStorage.setItem(STORAGE_KEY,JSON.stringify(saved))
      .catch(() => setStorageError(true));
  },[saved,loading]);


  const choosePhoto = async (camera=false) => {
    try {
      const permission = camera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if(!permission.granted){showNotice('Permiso necesario','Debes permitir el acceso para continuar.');return;}
      const options={mediaTypes:['images'],allowsEditing:true,aspect:[4,5],quality:0.7,base64:true};
      const result = camera ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
      if(!result.canceled && result.assets?.[0]?.uri) {
        const asset = result.assets[0];
        if(!asset.base64) throw new Error('El teléfono no entregó los datos de la imagen. Prueba con otra foto.');
        setPostImage(asset.uri);
        setPostImageBase64(asset.base64);
        setPostImageMime(asset.mimeType || 'image/jpeg');
      }
    } catch(e){showNotice('No se pudo leer la foto',e?.message || 'Revisa los permisos de cámara y galería e inténtalo otra vez.');}
  };
  const publishPost = async () => {
    if(!postImage){showNotice('Agrega una foto','Toma una foto o elige una imagen de tu galería.');return;}
    if(!session){showNotice('Inicia sesión','Entra a tu cuenta para publicar.');return;}
    setAuthBusy(true);
    try {
      if(!postImageBase64) throw new Error('Selecciona la foto nuevamente para poder subirla.');
      const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
      const cleanBase64=postImageBase64.replace(/[^A-Za-z0-9+/]/g,'');
      const imageData=new Uint8Array(Math.floor(cleanBase64.length*3/4));
      let buffer=0,bits=0,byteIndex=0;
      for(let i=0;i<cleanBase64.length;i++){
        const value=alphabet.indexOf(cleanBase64[i]);
        if(value<0) continue;
        buffer=(buffer<<6)|value;bits+=6;
        if(bits>=8){bits-=8;imageData[byteIndex++]=(buffer>>bits)&255;}
      }
      const uploadData=imageData.subarray(0,byteIndex);
      if(!uploadData.length) throw new Error('La foto está vacía. Elige otra imagen.');
      const extension = postImageMime.split('/')[1]?.replace('jpeg','jpg') || 'jpg';
      const path = session.user.id+'/'+Date.now()+'.'+extension;
      const {error:uploadError} = await supabase.storage.from('community')
        .upload(path,uploadData,{contentType:postImageMime,upsert:false});
      if(uploadError) throw uploadError;
      const {error:insertError} = await supabase.from('posts').insert({
        user_id:session.user.id,image_path:path,caption:postCaption.trim(),category:postCategory
      });
      if(insertError) throw insertError;
      setPostImage(null);setPostImageBase64(null);setPostImageMime('image/jpeg');setPostCaption('');
      await loadCommunity();
      showNotice('¡Publicado!','Tu creación ya está en la comunidad.');
    } catch(error) {
      showNotice('No se pudo publicar',error.message || 'Inténtalo de nuevo.');
    } finally { setAuthBusy(false); }
  };
  const ratePost = async (id,score) => {
    if(!session){showNotice('Inicia sesión','Entra a tu cuenta para calificar.');return;}
    try {
      const {error} = await supabase.from('ratings').upsert(
        {post_id:id,user_id:session.user.id,score},
        {onConflict:'post_id,user_id'}
      );
      if(error) throw error;
      await loadCommunity();
    } catch(error) {
      showNotice('No se pudo calificar','No se pudo guardar tu calificación. Revisa tu conexión e inténtalo otra vez.');
    }
  };
  const makeIdea = () => {
    const pool = PROMPTS[category] || PROMPTS.Todas;
    const recent = result && resultCategory === category ? result.split(' Enfócate en:')[0] : '';
    const choices = pool.filter(item => item !== recent);
    const prompt = choices[Math.floor(Math.random()*choices.length)];
    const extra = brief.trim() ? ' Enfócate en: '+brief.trim()+'.' : '';
    setResult(prompt+extra);
    setResultCategory(category);
  };
  const saveIdea = () => {
    if (!result) return;
    if (saved.some(item => item.text === result)) {
      showNotice('Ya está guardada','Esta idea ya está en tu cuaderno.');
      return;
    }
    setSaved([{id:String(Date.now()),text:result,category:resultCategory,date:new Date().toISOString()},...saved]);
    showNotice('Guardada','Tu idea ya está en Mi cuaderno. ✨');
  };
  const addNote = () => {
    const value=note.trim();
    if(!value) { showNotice('Escribe tu idea','Añade una frase antes de guardarla.'); return; }
    setSaved([{id:String(Date.now()),text:value,category:'Idea propia',date:new Date().toISOString()},...saved]);
    setNote('');
  };
  const removeIdea = id => showNotice('Eliminar idea','¿Quieres quitarla de tu cuaderno?',[
    {text:'Cancelar',style:'cancel'},
    {text:'Eliminar',style:'destructive',onPress:()=>setSaved(old=>old.filter(item=>item.id!==id))}
  ]);
  const shareIdea = async text => {
    try { await Share.share({message:text+' — CHISPA'}); } catch(e) { showNotice('No se pudo compartir','Inténtalo de nuevo.'); }
  };
  const filtered = useMemo(()=>saved.filter(item=>item.text.toLowerCase().includes(search.toLowerCase())),[saved,search]);
  const button = (label,action,secondary=false) => (
    <TouchableOpacity accessibilityRole="button" activeOpacity={0.82} style={[styles.button,secondary&&styles.secondary]} onPress={action}>
      <Text style={[styles.buttonText,secondary&&styles.secondaryText]}>{label}</Text>
    </TouchableOpacity>
  );
  const nav = [{id:'Inicio',icon:'⌂',label:'Inicio'},{id:'Comunidad',icon:'◎',label:'Comunidad'},{id:'Ideas',icon:'✦',label:'Ideas'},{id:'Ejercicios',icon:'◈',label:'Retos'},{id:'Cuaderno',icon:'▤',label:'Cuaderno'}];
  const heading = (title,sub) => <View style={styles.sectionHead}><Text style={styles.h1}>{title}</Text>{sub?<Text style={styles.muted}>{sub}</Text>:null}</View>;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#130D1D"/>
      <View style={styles.container}>
        <View style={styles.header}>
          <View><Text style={styles.logo}>CHISPA<Text style={styles.logoDot}>.</Text></Text><Text style={styles.tagline}>ENCIENDE TU CREATIVIDAD</Text></View>
          <View style={styles.headerMark}><Text style={styles.headerMarkText}>✦</Text></View>
        </View>
        <KeyboardAvoidingView style={styles.body} behavior={Platform.OS==='ios'?'padding':undefined}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {page==='Inicio' && <>
              <View style={styles.hero}>
                <Text style={styles.eyebrow}>TU ESPACIO CREATIVO</Text>
                <Text style={styles.heroTitle}>Toda gran obra comienza con una chispa.</Text>
                <Text style={styles.heroText}>Explora ideas, rompe la rutina y vuelve a crear a tu manera.</Text>
                {button('✦  Generar una idea',()=>{setPage('Ideas');makeIdea();})}
                <Text style={styles.heroFoot}>Sin presión. Sin reglas. Empieza por probar.</Text>
              </View>
              <View style={styles.statRow}>
                <View style={styles.stat}><Text style={styles.statNumber}>{saved.length}</Text><Text style={styles.statLabel}>Ideas guardadas</Text></View>
                <View style={styles.stat}><Text style={styles.statNumber}>11</Text><Text style={styles.statLabel}>Disciplinas creativas</Text></View>
                <View style={styles.stat}><Text style={styles.statNumber}>∞</Text><Text style={styles.statLabel}>Formas de crear</Text></View>
              </View>
              {heading('Explora CHISPA','Pequeños pasos para volver a crear.')}
              <TouchableOpacity style={styles.feature} onPress={()=>setPage('Comunidad')}><Text style={styles.featureIcon}>📸</Text><View style={styles.featureCopy}><Text style={styles.featureTitle}>Comunidad creativa</Text><Text style={styles.featureText}>Publica tus creaciones y descubre nuevas obras.</Text></View><Text style={styles.chevron}>›</Text></TouchableOpacity>
              <TouchableOpacity style={styles.feature} onPress={()=>setPage('Ideas')}><Text style={styles.featureIcon}>💡</Text><View style={styles.featureCopy}><Text style={styles.featureTitle}>Generador de ideas</Text><Text style={styles.featureText}>Encuentra un punto de partida para tu próxima obra.</Text></View><Text style={styles.chevron}>›</Text></TouchableOpacity>
              <TouchableOpacity style={styles.feature} onPress={()=>setPage('Ejercicios')}><Text style={styles.featureIcon}>🧠</Text><View style={styles.featureCopy}><Text style={styles.featureTitle}>Retos creativos</Text><Text style={styles.featureText}>Ejercicios breves para salir de la rutina.</Text></View><Text style={styles.chevron}>›</Text></TouchableOpacity>
              <TouchableOpacity style={styles.feature} onPress={()=>setPage('Cuaderno')}><Text style={styles.featureIcon}>📓</Text><View style={styles.featureCopy}><Text style={styles.featureTitle}>Mi cuaderno</Text><Text style={styles.featureText}>Conserva tus ideas y vuelve a ellas cuando quieras.</Text></View><Text style={styles.chevron}>›</Text></TouchableOpacity>
              <Text style={styles.footer}>CHISPA · Tu creatividad, a tu ritmo.</Text>
            </>}
            {page==='Comunidad' && <>
              {heading('Comunidad creativa','Comparte lo que haces. Cada creación merece un espacio.')}
              {!session ? <View style={styles.noteCard}>
                <Text style={styles.label}>{authMode==='signup'?'Crear cuenta para participar':'Inicia sesión para participar'}</Text>
                <Text style={styles.muted}>Puedes seguir usando ideas y retos sin registrarte. Para publicar y calificar, necesitas una cuenta.</Text>
                <Text style={styles.label}>Correo electrónico</Text>
                <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="tu@correo.com" placeholderTextColor="#8F829E" style={styles.input}/>
                <Text style={styles.label}>Contraseña</Text>
                <TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="Mínimo 6 caracteres" placeholderTextColor="#8F829E" style={styles.input}/>
                {authMessage!==''?<Text style={styles.warning}>{authMessage}</Text>:null}
                <TouchableOpacity style={styles.button} onPress={authenticate} disabled={authBusy}>
                  {authBusy?<ActivityIndicator color="#24152F"/>:<Text style={styles.buttonText}>{authMode==='signup'?'Crear cuenta':'Iniciar sesión'}</Text>}
                </TouchableOpacity>
                <TouchableOpacity onPress={()=>{setAuthMode(authMode==='signup'?'login':'signup');setAuthMessage('');}}>
                  <Text style={styles.authSwitch}>{authMode==='signup'?'¿Ya tienes cuenta? Inicia sesión':'¿No tienes cuenta? Regístrate'}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={()=>Linking.openURL('https://liomaracosta24-coder.github.io/Chispa-app/privacy-policy.html')}>
                  <Text style={styles.privacyLink}>Política de privacidad</Text>
                </TouchableOpacity>
              </View> : <View style={styles.communityNotice}>
                <Text style={styles.communityNoticeText}>Sesión iniciada: {session.user.email || 'artista'} </Text>
                <TouchableOpacity onPress={async()=>{await supabase.auth.signOut();setAuthMessage('');}}>
                  <Text style={styles.authSwitch}>Cerrar sesión</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={()=>setDeleteConfirm(true)} disabled={deletingAccount}>
                  <Text style={styles.deleteAccountText}>Eliminar mi cuenta y mis datos</Text>
                </TouchableOpacity>
              </View>}
              {session ? <View style={styles.noteCard}>
                <Text style={styles.label}>Publica una creación</Text>
                <View style={styles.photoActions}>
                  <TouchableOpacity style={styles.photoButton} onPress={()=>choosePhoto(true)}><Text style={styles.photoButtonText}>📷 Tomar foto</Text></TouchableOpacity>
                  <TouchableOpacity style={styles.photoButton} onPress={()=>choosePhoto(false)}><Text style={styles.photoButtonText}>🖼️ Galería</Text></TouchableOpacity>
                </View>
                {postImage?<Image source={{uri:postImage}} style={styles.postPreview}/>:<View style={styles.photoPlaceholder}><Text style={styles.photoPlaceholderIcon}>✧</Text><Text style={styles.muted}>Tu obra aparecerá aquí</Text></View>}
                <Text style={styles.label}>Disciplina</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                  {CATEGORIES.filter(x=>x!=='Todas').map(item=><TouchableOpacity key={item} onPress={()=>setPostCategory(item)} style={[styles.chip,postCategory===item&&styles.chipActive]}><Text style={[styles.chipText,postCategory===item&&styles.chipTextActive]}>{item}</Text></TouchableOpacity>)}
                </ScrollView>
                <TextInput value={postCaption} onChangeText={setPostCaption} placeholder="Cuéntanos sobre tu creación..." placeholderTextColor="#8F829E" style={[styles.input,styles.multiline]} multiline maxLength={240}/>
                {button(authBusy?'Publicando...':'Publicar creación ✨',publishPost)}
              </View> : null}
              <View style={styles.communityNotice}><Text style={styles.communityNoticeText}>Las publicaciones y calificaciones se comparten con otros artistas. Apoya el trabajo de la comunidad con respeto.</Text></View>
              <Text style={styles.listTitle}>Muro creativo · {posts.length}</Text>
              {communityLoading?<ActivityIndicator color="#D6A5FF" style={{margin:25}}/>:posts.length===0?<View style={styles.empty}><Text style={styles.emptyIcon}>✧</Text><Text style={styles.emptyTitle}>El muro está esperando tu primera obra</Text><Text style={styles.muted}>Publica una foto para comenzar.</Text></View>:posts.map(post=><View key={post.id} style={styles.postCard}>
                {post.image ? <Image source={{uri:post.image}} style={styles.postImage} resizeMode="cover" onError={()=>{
                  if(post.imageFallback && post.image!==post.imageFallback) {
                    setPosts(old=>old.map(p=>p.id===post.id?{...p,image:post.imageFallback,imageFallback:null}:p));
                  } else {
                    setPosts(old=>old.map(p=>p.id===post.id?{...p,image:null}:p));
                  }
                }}/> : <View style={[styles.postImage,styles.imageUnavailable]}><Text style={styles.photoPlaceholderIcon}>✧</Text><Text style={styles.muted}>Imagen no disponible</Text><Text style={styles.ratingHint}>Vuelve a cargar la publicación</Text></View>}
                <Text style={styles.savedCategory}>{post.category}</Text>
                {post.caption?<Text style={styles.savedText}>{post.caption}</Text>:null}
                <Text style={styles.ratingLabel}>Califica esta creación</Text>
                <View style={styles.stars}>{[1,2,3,4,5].map(n=><TouchableOpacity key={n} onPress={()=>ratePost(post.id,n)}><Text style={styles.star}>{(post.ratings||[]).some(r=>session && r.user_id===session.user.id && r.score>=n)?'★':'☆'}</Text></TouchableOpacity>)}</View>
                <Text style={styles.ratingHint}>{(post.ratings||[]).length ? 'Promedio: '+((post.ratings.reduce((sum,r)=>sum+r.score,0)/post.ratings.length).toFixed(1))+'/5 · '+post.ratings.length+' calificaciones' : 'Sé el primero en calificar'}</Text>
              </View>)}
            </>}
            {page==='Ideas' && <>
              {heading('Generador de ideas','Una chispa puede convertirse en cualquier cosa.')}
              <Text style={styles.label}>¿Qué tipo de creación quieres explorar?</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                {CATEGORIES.map(item=><TouchableOpacity key={item} onPress={()=>setCategory(item)} style={[styles.chip,category===item&&styles.chipActive]}><Text style={[styles.chipText,category===item&&styles.chipTextActive]}>{item}</Text></TouchableOpacity>)}
              </ScrollView>
              <Text style={styles.label}>Añade un tema (opcional)</Text>
              <TextInput value={brief} onChangeText={setBrief} placeholder="Ej. el mar, la nostalgia, el futuro..." placeholderTextColor="#8F829E" style={styles.input} maxLength={100} returnKeyType="done"/>
              {button('Crear una nueva chispa ✨',makeIdea)}
              {result!==''&&<View style={styles.resultCard}>
                <Text style={styles.eyebrow}>TU PUNTO DE PARTIDA · {resultCategory.toUpperCase()}</Text>
                <Text style={styles.resultText}>{result}</Text>
                {button('Guardar en mi cuaderno',saveIdea)}
                {button('Probar otra idea ↻',makeIdea,true)}
              </View>}
              <Text style={styles.smallPrint}>Las ideas se generan dentro de la app; no necesitas conexión a internet.</Text>
            </>}
            {page==='Ejercicios' && <>
              {heading('Retos creativos','Ejercicios cortos para activar nuevas conexiones.')}
              <View style={styles.exerciseCard}>
                <Text style={styles.eyebrow}>RETO {exerciseIndex+1} DE {EXERCISES.length} · {EXERCISES[exerciseIndex].time}</Text>
                <Text style={styles.exerciseTitle}>{EXERCISES[exerciseIndex].title}</Text>
                <Text style={styles.exerciseText}>{EXERCISES[exerciseIndex].body}</Text>
                <View style={styles.tip}><Text style={styles.tipText}>✦  Consejo: no busques hacerlo perfecto. Busca empezar.</Text></View>
                {button('Siguiente reto →',()=>setExerciseIndex((exerciseIndex+1)%EXERCISES.length))}
                {button('Guardar este reto',()=>{const ex=EXERCISES[exerciseIndex];setSaved([{id:String(Date.now()),text:ex.title+': '+ex.body,category:'Reto creativo',date:new Date().toISOString()},...saved]);showNotice('Reto guardado','Lo encontrarás en tu cuaderno.');},true)}
              </View>
              <Text style={styles.smallPrint}>Puedes repetir cualquier reto las veces que quieras.</Text>
            </>}
            {page==='Cuaderno' && <>
              {heading('Mi cuaderno','Tus ideas son tuyas. Guárdalas y hazlas crecer.')}
              <View style={styles.noteCard}>
                <Text style={styles.label}>Escribe una idea propia</Text>
                <TextInput value={note} onChangeText={setNote} placeholder="Una imagen, una frase, un proyecto..." placeholderTextColor="#8F829E" style={[styles.input,styles.multiline]} multiline maxLength={500} textAlignVertical="top"/>
                {button('Guardar mi idea',addNote)}
              </View>
              <Text style={styles.listTitle}>{saved.length} {saved.length===1?'idea guardada':'ideas guardadas'}</Text>
              <TextInput value={search} onChangeText={setSearch} placeholder="Buscar en mi cuaderno..." placeholderTextColor="#8F829E" style={styles.input}/>
              {loading?<ActivityIndicator color="#D6A5FF" style={{margin:25}}/>:filtered.length===0?<View style={styles.empty}><Text style={styles.emptyIcon}>✧</Text><Text style={styles.emptyTitle}>{saved.length===0?'Tu cuaderno está esperando':'No encontramos esa idea'}</Text><Text style={styles.muted}>{saved.length===0?'Guarda una chispa del generador o escribe tu propia idea.':'Prueba con otra palabra.'}</Text></View>:filtered.map(item=><View style={styles.savedCard} key={item.id}>
                <Text style={styles.savedCategory}>{item.category||'Idea'}</Text><Text style={styles.savedText}>{item.text}</Text>
                <View style={styles.actions}><TouchableOpacity onPress={()=>shareIdea(item.text)}><Text style={styles.actionText}>Compartir ↗</Text></TouchableOpacity><TouchableOpacity onPress={()=>removeIdea(item.id)}><Text style={styles.deleteText}>Eliminar</Text></TouchableOpacity></View>
              </View>)}
              {storageError&&<Text style={styles.warning}>No se pudo guardar en este momento. Comprueba el almacenamiento del dispositivo.</Text>}
            </>}
          </ScrollView>
        </KeyboardAvoidingView>
        <View style={styles.nav}>
          {nav.map(item=><TouchableOpacity key={item.id} onPress={()=>setPage(item.id)} style={styles.navItem} accessibilityRole="button" accessibilityState={{selected:page===item.id}}><Text style={[styles.navIcon,page===item.id&&styles.navSelected]}>{item.icon}</Text><Text style={[styles.navLabel,page===item.id&&styles.navSelected]}>{item.label}</Text><View style={[styles.navLine,page===item.id&&styles.navLineActive]}/></TouchableOpacity>)}
        </View>
      </View>
        <Modal visible={!!notice} transparent animationType="fade" onRequestClose={()=>setNotice(null)}>
          <View style={styles.noticeOverlay}>
            <View style={styles.noticeCard}>
              <Text style={styles.noticeTitle}>{notice?.title}</Text>
              <Text style={styles.noticeMessage}>{notice?.message}</Text>
              <TouchableOpacity style={styles.noticeButton} onPress={()=>setNotice(null)}>
                <Text style={styles.noticeButtonText}>Entendido</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
        <Modal visible={deleteConfirm} transparent animationType="fade" onRequestClose={()=>!deletingAccount&&setDeleteConfirm(false)}>
          <View style={styles.noticeOverlay}>
            <View style={styles.noticeCard}>
              <Text style={styles.noticeTitle}>¿Eliminar tu cuenta?</Text>
              <Text style={styles.noticeMessage}>Esta acción es permanente. Se eliminarán tu cuenta de CHISPA, tus publicaciones, calificaciones e imágenes de Comunidad. Las ideas guardadas localmente en este teléfono no se eliminarán.</Text>
              <TouchableOpacity style={[styles.noticeButton,styles.dangerButton]} onPress={deleteAccount} disabled={deletingAccount}>
                {deletingAccount?<ActivityIndicator color="#FFFFFF"/>:<Text style={styles.dangerButtonText}>Sí, eliminar mi cuenta</Text>}
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelDeleteButton} onPress={()=>setDeleteConfirm(false)} disabled={deletingAccount}>
                <Text style={styles.noticeButtonText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
    </SafeAreaView>
  );
}

const styles=StyleSheet.create({
  safe:{flex:1,backgroundColor:'#130D1D'},
  noticeOverlay:{flex:1,backgroundColor:'rgba(8,4,13,0.78)',justifyContent:'center',alignItems:'center',padding:28},
  noticeCard:{width:'100%',backgroundColor:'#24182F',borderRadius:22,padding:22,borderWidth:1,borderColor:'#6A4B80'},
  noticeTitle:{fontSize:19,fontWeight:'800',color:'#FFF',marginBottom:10},
  noticeMessage:{fontSize:14,lineHeight:22,color:'#D8CBE2'},
  noticeButton:{backgroundColor:'#D6A5FF',paddingVertical:13,borderRadius:13,alignItems:'center',marginTop:20},
  noticeButtonText:{color:'#24152F',fontWeight:'800'},
  dangerButton:{backgroundColor:'#9F3F58'},
  dangerButtonText:{color:'#FFFFFF',fontWeight:'800'},
  cancelDeleteButton:{backgroundColor:'#3B2A4A',paddingVertical:13,borderRadius:13,alignItems:'center',marginTop:10},
  deleteAccountText:{color:'#E6A2A2',fontWeight:'700',textAlign:'center',marginTop:12,padding:8},
  privacyLink:{color:'#B9A6C8',fontSize:11,textAlign:'center',marginTop:12,textDecorationLine:'underline'},
  imageUnavailable:{alignItems:'center',justifyContent:'center'},
  authSwitch:{color:'#D6A5FF',fontWeight:'700',textAlign:'center',marginTop:16,padding:8},
  container:{flex:1,backgroundColor:'#130D1D'},
  header:{paddingHorizontal:22,paddingTop:10,paddingBottom:16,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
  logo:{fontSize:29,fontWeight:'900',letterSpacing:3,color:'#FFF'},
  logoDot:{color:'#D6A5FF'},
  tagline:{fontSize:9,letterSpacing:2.2,color:'#A998B9',marginTop:3},
  headerMark:{width:39,height:39,borderRadius:14,backgroundColor:'#2C1E3A',alignItems:'center',justifyContent:'center'},
  headerMarkText:{fontSize:23,color:'#D6A5FF'},
  body:{flex:1},
  content:{paddingHorizontal:20,paddingBottom:24},
  hero:{backgroundColor:'#2B1D39',borderRadius:25,padding:23,marginTop:8,marginBottom:18,borderWidth:1,borderColor:'#49345B'},
  eyebrow:{fontSize:10,letterSpacing:1.8,fontWeight:'800',color:'#D6A5FF',marginBottom:12},
  heroTitle:{fontSize:30,lineHeight:36,fontWeight:'800',color:'#FFF',marginBottom:12},
  heroText:{fontSize:15,lineHeight:24,color:'#D8CBE2',marginBottom:14},
  heroFoot:{fontSize:11,color:'#B9A6C8',textAlign:'center',marginTop:12},
  button:{backgroundColor:'#D6A5FF',borderRadius:14,paddingVertical:15,paddingHorizontal:17,alignItems:'center',justifyContent:'center',marginTop:10},
  buttonText:{color:'#24152F',fontSize:14,fontWeight:'800'},
  secondary:{backgroundColor:'#3B2A4A',borderWidth:1,borderColor:'#624879'},
  secondaryText:{color:'#E8D7F5'},
  statRow:{flexDirection:'row',gap:8,marginBottom:15},
  stat:{flex:1,backgroundColor:'#21172D',borderRadius:15,paddingVertical:14,alignItems:'center'},
  statNumber:{fontSize:20,fontWeight:'800',color:'#FFF'},
  statLabel:{fontSize:9,color:'#B9A6C8',marginTop:4,textAlign:'center'},
  sectionHead:{marginTop:17,marginBottom:10},
  h1:{fontSize:25,fontWeight:'800',color:'#FFF',marginBottom:6},
  muted:{fontSize:13,lineHeight:20,color:'#B9A9C6'},
  feature:{flexDirection:'row',alignItems:'center',backgroundColor:'#21172D',padding:15,borderRadius:17,marginVertical:6,borderWidth:1,borderColor:'#382844'},
  featureIcon:{fontSize:25,marginRight:13},
  featureCopy:{flex:1},
  featureTitle:{fontSize:15,fontWeight:'800',color:'#FFF',marginBottom:4},
  featureText:{fontSize:12,lineHeight:18,color:'#B9A9C6'},
  chevron:{fontSize:27,color:'#D6A5FF',marginLeft:8},
  footer:{textAlign:'center',fontSize:10,color:'#8D7B9C',marginTop:22,marginBottom:12},
  label:{fontSize:13,fontWeight:'700',color:'#E9DDF2',marginTop:16,marginBottom:9},
  chips:{gap:8,paddingBottom:8},
  chip:{paddingVertical:9,paddingHorizontal:14,borderRadius:30,backgroundColor:'#24192F',borderWidth:1,borderColor:'#463351'},
  chipActive:{backgroundColor:'#D6A5FF',borderColor:'#D6A5FF'},
  chipText:{fontSize:12,color:'#D5C6E0'},
  chipTextActive:{color:'#24152F',fontWeight:'800'},
  input:{backgroundColor:'#21172D',borderRadius:13,paddingHorizontal:15,paddingVertical:14,color:'#FFF',fontSize:14,borderWidth:1,borderColor:'#44334F',marginTop:3},
  resultCard:{backgroundColor:'#2B1D39',padding:20,borderRadius:20,marginTop:22,borderWidth:1,borderColor:'#5A416D'},
  resultText:{fontSize:20,lineHeight:30,fontWeight:'700',color:'#FFF',marginVertical:8},
  smallPrint:{fontSize:11,lineHeight:17,color:'#94839F',textAlign:'center',marginTop:15},
  exerciseCard:{backgroundColor:'#2B1D39',padding:22,borderRadius:22,marginTop:10,borderWidth:1,borderColor:'#49345B'},
  exerciseTitle:{fontSize:25,fontWeight:'800',color:'#FFF',marginBottom:13},
  exerciseText:{fontSize:16,lineHeight:27,color:'#E0D4E9'},
  tip:{backgroundColor:'#21172D',padding:13,borderRadius:12,marginTop:18},
  tipText:{fontSize:12,lineHeight:19,color:'#D6B8EF'},
  noteCard:{backgroundColor:'#21172D',padding:16,borderRadius:17,marginTop:8},
  photoActions:{flexDirection:'row',gap:9,marginTop:10},
  photoButton:{flex:1,backgroundColor:'#3B2A4A',borderRadius:12,padding:13,alignItems:'center'},
  photoButtonText:{color:'#E8D7F5',fontWeight:'800',fontSize:12},
  postPreview:{width:'100%',height:260,borderRadius:14,marginTop:12},
  photoPlaceholder:{height:160,backgroundColor:'#2B1D39',borderRadius:14,marginTop:12,alignItems:'center',justifyContent:'center'},
  photoPlaceholderIcon:{fontSize:36,color:'#D6A5FF',marginBottom:6},
  communityNotice:{backgroundColor:'#2B1D39',borderRadius:13,padding:13,marginTop:13,borderWidth:1,borderColor:'#49345B'},
  communityNoticeText:{fontSize:11,lineHeight:18,color:'#D8CBE2'},
  postCard:{backgroundColor:'#21172D',padding:14,borderRadius:17,marginVertical:7,borderWidth:1,borderColor:'#382844'},
  postImage:{width:'100%',height:300,borderRadius:12,marginBottom:13,backgroundColor:'#2B1D39'},
  ratingLabel:{fontSize:12,fontWeight:'700',color:'#E9DDF2',marginTop:16},
  stars:{flexDirection:'row',gap:8,marginTop:7},
  star:{fontSize:30,color:'#D6A5FF'},
  ratingHint:{fontSize:10,color:'#A998B9',marginTop:4},
  multiline:{minHeight:100},
  listTitle:{fontSize:16,fontWeight:'800',color:'#FFF',marginTop:24,marginBottom:8},
  empty:{alignItems:'center',paddingVertical:35,paddingHorizontal:15},
  emptyIcon:{fontSize:38,color:'#D6A5FF',marginBottom:8},
  emptyTitle:{fontSize:16,fontWeight:'800',color:'#FFF',marginBottom:7},
  savedCard:{backgroundColor:'#21172D',padding:16,borderRadius:16,marginVertical:6,borderWidth:1,borderColor:'#382844'},
  savedCategory:{fontSize:10,letterSpacing:1.3,textTransform:'uppercase',fontWeight:'800',color:'#D6A5FF',marginBottom:8},
  savedText:{fontSize:15,lineHeight:23,color:'#F1EAF5'},
  actions:{flexDirection:'row',justifyContent:'space-between',marginTop:16,paddingTop:12,borderTopWidth:1,borderColor:'#403149'},
  actionText:{fontSize:12,fontWeight:'700',color:'#D6A5FF'},
  deleteText:{fontSize:12,fontWeight:'700',color:'#E6A2A2'},
  warning:{color:'#F0B5B5',fontSize:12,lineHeight:18,marginTop:12},
  nav:{flexDirection:'row',alignItems:'center',backgroundColor:'#1B1325',borderTopWidth:1,borderColor:'#49345B',paddingTop:0,paddingBottom:Platform.OS==='ios'?8:12,minHeight:69,marginBottom:Platform.OS==='android'?30:0,elevation:16},
  navItem:{flex:1,minWidth:0,minHeight:54,alignItems:'center',justifyContent:'center',paddingHorizontal:2,paddingVertical:2},
  navIcon:{fontSize:21,color:'#A99AB5',lineHeight:25},
  navLabel:{fontSize:10,color:'#B7A9C2',marginTop:3,fontWeight:'700',textAlign:'center'},
  navSelected:{color:'#D6A5FF'},
  navLine:{height:2,width:18,borderRadius:2,backgroundColor:'transparent',marginTop:5},
  navLineActive:{backgroundColor:'#D6A5FF'}
});
