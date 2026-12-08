import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { Page, Heading, Card } from '../../components/ui';
import { palette } from '../../constants/palette';

type Summary = { total: number; done: number; subjects: number; sessions: number };
type Task = { id: number; titulo: string; materia: string | null; prazo: string | null; concluida: number };

export default function HomeScreen() {
  const db = useSQLiteContext();
  const [summary, setSummary] = useState<Summary>({ total: 0, done: 0, subjects: 0, sessions: 0 });
  const [tasks, setTasks] = useState<Task[]>([]);
  const load = useCallback(async () => {
    const s = await db.getFirstAsync<Summary>(`
      SELECT (SELECT COUNT(*) FROM tarefas) total,
      (SELECT COUNT(*) FROM tarefas WHERE concluida=1) done,
      (SELECT COUNT(*) FROM materias) subjects,
      (SELECT COALESCE(SUM(minutos),0) FROM sessoes_foco) sessions`);
    setSummary(s ?? { total: 0, done: 0, subjects: 0, sessions: 0 });
    setTasks(await db.getAllAsync<Task>(`SELECT t.id,t.titulo,m.nome materia,t.prazo,t.concluida FROM tarefas t LEFT JOIN materias m ON m.id=t.materia_id ORDER BY t.concluida ASC,t.id DESC LIMIT 5`));
  }, [db]);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  const percent = summary.total ? Math.round(summary.done / summary.total * 100) : 0;
  return <Page><ScrollView contentContainerStyle={styles.content}>
    <Heading eyebrow="SEU CANTINHO DE ESTUDOS ♡" title="Olá, estudante!" subtitle="Vamos brilhar hoje? Um passo de cada vez. ✨" />
    <Card style={styles.hero}>
      <Text style={styles.kicker}>SEU OBJETIVO</Text>
      <Text style={styles.heroTitle}>Pequenos passos,</Text><Text style={styles.heroTitle}>grandes conquistas!</Text>
      <Text style={styles.heroText}>Você já concluiu {percent}% das suas tarefas.</Text>
      <View style={styles.track}><View style={[styles.fill,{width:`${percent}%`}]} /></View>
      <Text style={styles.heroText}>{summary.done} de {summary.total} tarefas finalizadas ♡</Text>
    </Card>
    <Text style={styles.section}>Meu resumo</Text>
    <View style={styles.stats}>
      <View style={[styles.stat,{backgroundColor:palette.pinkLight}]}><Text style={styles.icon}>📝</Text><Text style={styles.number}>{summary.total}</Text><Text style={styles.caption}>Tarefas</Text></View>
      <View style={[styles.stat,{backgroundColor:palette.purpleLight}]}><Text style={styles.icon}>📚</Text><Text style={styles.number}>{summary.subjects}</Text><Text style={styles.caption}>Matérias</Text></View>
      <View style={[styles.stat,{backgroundColor:palette.greenLight}]}><Text style={styles.icon}>⭐</Text><Text style={styles.number}>{summary.done}</Text><Text style={styles.caption}>Concluídas</Text></View>
    </View>
    <Card><Text style={styles.section}>Tempo de foco</Text><Text style={styles.number}>{Math.floor(summary.sessions/60)}h {summary.sessions%60}min</Text><Text style={styles.caption}>Total registrado no Pomodoro</Text></Card>
    <Text style={styles.section}>Próximas tarefas</Text>
    {tasks.length===0 ? <Card><Text style={styles.caption}>Suas tarefas aparecerão aqui. Cadastre uma atividade na aba Tarefas ♡</Text></Card> : tasks.map(t=><Card key={t.id} style={styles.task}><Text style={{fontSize:20}}>{t.concluida?'☑️':'🌸'}</Text><View style={{flex:1}}><Text style={styles.taskTitle}>{t.titulo}</Text><Text style={styles.caption}>{t.materia??'Sem matéria'}{t.prazo?` • ${t.prazo}`:''}</Text></View></Card>)}
    <Text style={styles.footer}>STUDY GIRL • ORGANIZE. STUDY. SHINE.</Text>
  </ScrollView></Page>;
}
const styles=StyleSheet.create({
 content:{paddingBottom:30},hero:{marginHorizontal:20,backgroundColor:palette.purpleLight,padding:21},kicker:{color:palette.purple,fontWeight:'900',fontSize:10,letterSpacing:1.2,marginBottom:9},heroTitle:{fontSize:23,fontWeight:'900',color:'#59436F'},heroText:{color:'#806C91',fontSize:11,marginTop:11},track:{height:9,backgroundColor:'#FFF',borderRadius:9,overflow:'hidden',marginTop:14},fill:{height:'100%',backgroundColor:palette.pink},section:{fontSize:18,fontWeight:'900',color:palette.text,marginHorizontal:20,marginTop:17,marginBottom:11},stats:{flexDirection:'row',gap:9,marginHorizontal:20},stat:{flex:1,borderRadius:16,alignItems:'center',paddingVertical:13},icon:{fontSize:19},number:{fontSize:23,fontWeight:'900',color:palette.text,marginTop:4},caption:{fontSize:11,color:palette.muted,marginTop:4},task:{marginHorizontal:20,flexDirection:'row',alignItems:'center',gap:11},taskTitle:{fontSize:13,fontWeight:'800',color:palette.text},footer:{textAlign:'center',fontSize:9,color:'#C5A7BB',letterSpacing:1.1,marginTop:20}
});
