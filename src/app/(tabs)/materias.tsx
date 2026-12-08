import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { Page, Heading, Card, Field, Label, PrimaryButton, Empty } from '../../components/ui';
import { palette } from '../../constants/palette';
type Subject={id:number;nome:string;cor:string};
const colors=['#FCE4F0','#F0E9FC','#E5F5EC','#FFF0DF','#E5F2FA'];
export default function MateriasScreen(){
 const db=useSQLiteContext(); const [name,setName]=useState(''); const [color,setColor]=useState(colors[0]); const [items,setItems]=useState<Subject[]>([]); const [editing,setEditing]=useState<number|null>(null);
 const load=useCallback(async()=>setItems(await db.getAllAsync<Subject>('SELECT id,nome,cor FROM materias ORDER BY nome COLLATE NOCASE')),[db]);
 useFocusEffect(useCallback(()=>{load();},[load]));
 async function save(){if(!name.trim()){Alert.alert('Atenção','Digite o nome da matéria.');return;} if(editing===null) await db.runAsync('INSERT INTO materias(nome,cor) VALUES(?,?)',name.trim(),color); else await db.runAsync('UPDATE materias SET nome=?,cor=? WHERE id=?',name.trim(),color,editing);setName('');setEditing(null);setColor(colors[0]);load();}
 function remove(item:Subject){Alert.alert('Excluir matéria',`Excluir ${item.nome}?`,[{text:'Cancelar',style:'cancel'},{text:'Excluir',style:'destructive',onPress:async()=>{await db.runAsync('DELETE FROM materias WHERE id=?',item.id);load();}}]);}
 return <Page><FlatList data={items} keyExtractor={x=>String(x.id)} contentContainerStyle={{paddingBottom:30}} ListHeaderComponent={<><Heading eyebrow="STUDY GIRL ♡" title="Minhas matérias" subtitle="Organize suas disciplinas por cor."/><Card><Label>{editing===null?'Nova matéria':'Editar matéria'}</Label><Field value={name} onChangeText={setName} placeholder="Ex.: Matemática"/><Label>Cor da matéria</Label><View style={s.colors}>{colors.map(c=><Pressable key={c} onPress={()=>setColor(c)} style={[s.dot,{backgroundColor:c,borderColor:color===c?palette.pinkDark:c,borderWidth:color===c?3:1]}/>)}</View><PrimaryButton title={editing===null?'+ Adicionar matéria':'Salvar alterações'} onPress={save}/>{editing!==null&&<PrimaryButton title="Cancelar edição" secondary onPress={()=>{setEditing(null);setName('');}}/>}</Card><Text style={s.heading}>Disciplinas cadastradas ({items.length})</Text></>} ListEmptyComponent={<Empty>Nenhuma matéria cadastrada ainda. Adicione sua primeira disciplina! 🎀</Empty>} renderItem={({item})=><View style={[s.item,{backgroundColor:item.cor}]}><Text style={s.itemName}>📚 {item.nome}</Text><Pressable onPress={()=>{setName(item.nome);setColor(item.cor);setEditing(item.id);}}><Text style={s.action}>Editar</Text></Pressable><Pressable onPress={()=>remove(item)}><Text style={[s.action,{color:palette.danger}]}>Excluir</Text></Pressable></View>}/></Page>;
}
const s=StyleSheet.create({colors:{flexDirection:'row',gap:12,marginBottom:15},dot:{width:34,height:34,borderRadius:17},heading:{fontSize:17,fontWeight:'900',color:palette.text,marginHorizontal:20,marginBottom:12},item:{marginHorizontal:20,marginBottom:9,padding:15,borderRadius:15,flexDirection:'row',alignItems:'center',gap:15},itemName:{flex:1,fontWeight:'800',color:palette.text},action:{fontSize:11,fontWeight:'800',color:palette.pinkDark}});
