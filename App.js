import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, ScrollView, StyleSheet } from 'react-native';

export default function App() {
  const [page, setPage] = useState('Inicio');
  const [idea, setIdea] = useState('');
  const [result, setResult] = useState('');
  const [saved, setSaved] = useState([]);

  const generate = () => {
    const ideas = [
      'Crea una obra que represente la libertad usando colores inesperados.',
      'Imagina un mundo donde los sueños se convierten en objetos.',
      'Combina la naturaleza con tecnología futurista.',
      'Representa la nostalgia sin utilizar palabras.',
      'Crea algo hermoso utilizando solamente tres elementos.'
    ];
    setResult(ideas[Math.floor(Math.random() * ideas.length)]);
  };

  const button = (label, action) => (
    <TouchableOpacity style={s.button} onPress={action}>
      <Text style={s.buttonText}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={s.container}>
      <Text style={s.logo}>CHISPA<Text style={{color:'#D49AFF'}}>.</Text></Text>
      <Text style={s.subtitle}>ENCIENDE TU CREATIVIDAD</Text>
      <ScrollView style={{flex:1}}>
        {page === 'Inicio' && <>
          <View style={s.hero}>
            <Text style={s.title}>¡Hola, artista! ✨</Text>
            <Text style={s.text}>Tu próxima gran idea puede comenzar aquí.</Text>
            {button('✦ Encontrar inspiración', generate)}
          </View>
          <Text style={s.heading}>Explora tu creatividad</Text>
          {button('💡 Generador de ideas', () => setPage('Ideas'))}
          {button('🧠 Ejercicios creativos', () => setPage('Ejercicios'))}
          {button('📓 Mi cuaderno', () => setPage('Guardadas'))}
        </>}
        {page === 'Ideas' && <>
          <Text style={s.heading}>Generador de ideas 💡</Text>
          <Text style={s.text}>¿Qué te gustaría crear?</Text>
          <TextInput style={s.input} placeholder="Escribe lo que tienes en mente..." placeholderTextColor="#A99AB8" value={idea} onChangeText={setIdea} />
          {button('Generar inspiración ✨', generate)}
          {result !== '' && <View style={s.card}>
            <Text style={s.heading}>Tu nueva chispa</Text>
            <Text style={s.text}>{result}</Text>
            {button('Guardar idea', () => setSaved([...saved, result]))}
          </View>}
        </>}
        {page === 'Ejercicios' && <>
          <Text style={s.heading}>Desbloquea tu mente 🧠</Text>
          <View style={s.card}>
            <Text style={s.title}>Reto de 5 minutos</Text>
            <Text style={s.text}>Crea algo sin borrar, corregir ni juzgar. Deja que tu imaginación tome el control.</Text>
            {button('Nuevo desafío', generate)}
            {result !== '' && <Text style={s.text}>{result}</Text>}
          </View>
        </>}
        {page === 'Guardadas' && <>
          <Text style={s.heading}>Mi cuaderno 📓</Text>
          {saved.length === 0 ? <Text style={s.text}>Todavía no tienes ideas guardadas.</Text> : saved.map((item, index) => (
            <View style={s.card} key={index}><Text style={s.text}>{item}</Text></View>
          ))}
        </>}
      </ScrollView>
      <View style={s.nav}>
        {['Inicio','Ideas','Ejercicios','Guardadas'].map(p => (
          <TouchableOpacity key={p} onPress={() => setPage(p)}><Text style={s.navText}>{p}</Text></TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex:1, backgroundColor:'#171020', paddingTop:45, paddingHorizontal:18 },
  logo: { color:'white', fontSize:30, fontWeight:'900', letterSpacing:3 },
  subtitle: { color:'#B99ACD', fontSize:10, letterSpacing:2, marginBottom:25 },
  hero: { backgroundColor:'#302044', padding:22, borderRadius:22, marginBottom:25 },
  title: { color:'white', fontSize:24, fontWeight:'bold', marginBottom:12 },
  heading: { color:'white', fontSize:21, fontWeight:'bold', marginVertical:15 },
  text: { color:'#DED2E8', fontSize:15, lineHeight:24, marginVertical:8 },
  button: { backgroundColor:'#C58BFF', padding:15, borderRadius:13, marginVertical:8, alignItems:'center' },
  buttonText: { color:'#24142F', fontWeight:'bold' },
  input: { backgroundColor:'#302044', color:'white', padding:15, borderRadius:12, marginVertical:15 },
  card: { backgroundColor:'#302044', padding:18, borderRadius:17, marginVertical:12 },
  nav: { flexDirection:'row', justifyContent:'space-around', paddingVertical:17, borderTopWidth:1, borderColor:'#493653' },
  navText: { color:'#D4B4F2', fontSize:11, fontWeight:'bold' }
});
