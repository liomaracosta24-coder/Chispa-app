import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Platform, SafeAreaView,
  ScrollView, Share, StatusBar, StyleSheet, Text, TextInput, Image,
  TouchableOpacity, View
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from './supabase';

const STORAGE_KEY = '@chispa/ideas/v1';
const POSTS_KEY = '@chispa/community/posts/v1';
const CATEGORIES = ['Todas','Dibujo','Pintura','Música','Escritura','Fotografía','Diseño','Danza','Teatro','Artesanía','Digital','Tatuador'];
const PROMPTS = {
  Dibujo: ['Dibuja un lugar que solo exista en tus recuerdos.','Diseña un personaje usando tres formas geométricas.','Ilustra una emoción sin dibujar rostros.','Dibuja un objeto cotidiano como si fuera extraordinario.'],
  Pintura: ['Pinta el sonido de una canción sin representar instrumentos.','Crea un paisaje con una paleta de solo tres colores.','Representa la calma usando colores intensos.','Pinta una escena desde el punto de vista de una hormiga.'],
  Música: ['Compón una melodía que empiece con una pregunta.','Crea un ritmo usando sonidos de tu entorno.','Escribe un coro sobre un recuerdo pequeño.','Mezcla dos estilos musicales que parezcan opuestos.'],
  Escritura: ['Escribe una historia donde el objeto principal tenga un secreto.','Describe una despedida sin usar la palabra adiós.','Cuenta un día normal desde la perspectiva de un edificio.','Escribe diez líneas que comiencen con “Y si…”.'],
  Fotografía: ['Fotografía algo común desde un ángulo inesperado.','Cuenta una historia en tres fotografías.','Busca formas y sombras que parezcan letras.','Retrata un color sin fotografiar objetos obvios.'],
  Diseño: ['Rediseña un objeto cotidiano para alguien del futuro.','Crea una identidad visual para una emoción.','Diseña un cartel usando solo tipografía y espacio.','Combina dos estilos visuales que nunca juntarías.'],
  Danza: ['Crea una secuencia de movimientos inspirada en el agua.','Baila una emoción cambiando solo la velocidad.','Inventa un movimiento para un sonido cotidiano.','Cuenta una historia sin desplazarte del sitio.'],
  Teatro: ['Improvisa una escena en la que nadie dice la verdad.','Interpreta una emoción usando solo las manos.','Crea un personaje a partir de una forma de caminar.','Representa una discusión entre dos objetos.'],
  Artesanía: ['Transforma un material reciclado en algo inesperado.','Crea una pieza inspirada en una textura natural.','Construye algo útil con solo tres materiales.','Haz una miniatura de un lugar imaginario.'],
  Digital: ['Crea una criatura combinando naturaleza y tecnología.','Diseña una interfaz para una emoción.','Haz una obra digital sin usar tu herramienta habitual.','Convierte una fotografía en un mundo fantástico.'],
  Tatuador: ['Diseña un tatuaje que represente una etapa importante de la vida usando un símbolo, sin recurrir a palabras.','Crea una composición de tatuaje combinando un elemento natural y uno geométrico.','Reinterpreta un animal como diseño de tatuaje usando solo líneas finas y formas simples.','Diseña una pieza en blackwork inspirada en una emoción.','Crea tres versiones de un mismo concepto para tatuaje: minimalista, ornamental y tradicional.'],
  Todas: ['Crea algo que represente la libertad usando colores inesperados.','Imagina un mundo donde los sueños se convierten en objetos.','Combina naturaleza y tecnología en una sola obra.','Representa la nostalgia sin utilizar palabras.','Crea algo hermoso utilizando solamente tres elementos.','Haz una obra sin usar tu herramienta favorita.','Convierte un error en el centro de tu creación.']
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
    const prompt = pool[Math.floor(Math.random()*pool.length)];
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
              </View> : <View style={styles.communityNotice}>
                <Text style={styles.communityNoticeText}>Sesión iniciada: {session.user.email || 'artista'} </Text>
                <TouchableOpacity onPress={async()=>{await supabase.auth.signOut();setAuthMessage('');}}>
                  <Text style={styles.authSwitch}>Cerrar sesión</Text>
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
