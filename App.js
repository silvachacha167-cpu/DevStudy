import React, { useEffect, useMemo, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  StatusBar,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@devstudy_data_v2";

// ==========================================
// PALETA DARK MODE (IDE / TERMINAL)
// ==========================================
const ACCENT = "#38BDF8"; // Ciano elétrico
const SUCCESS = "#3FB950"; // Verde terminal
const WARNING = "#D29922"; // Amarelo alerta
const DANGER = "#F85149"; // Vermelho erro/alta prioridade
const PURPLE = "#A78BFA"; // Roxo sintaxe
const DARK_TEXT = "#F0F6FC"; // Texto principal claro
const MUTED = "#8B949E"; // Texto secundário
const BG = "#0D1117"; // Fundo GitHub Dark
const CARD = "#161B22"; // Fundo dos cards
const BORDER = "#30363D"; // Borda sutil de IDE
const MONO = Platform.OS === "ios" ? "Menlo" : "monospace";

const initialSubjects = [
  { id: "1", name: "Algoritmos", color: "#38BDF8" },
  { id: "2", name: "Banco de Dados", color: "#A78BFA" },
  { id: "3", name: "Front-end", color: "#3FB950" },
];

const PRIORITIES = {
  LOW: { label: "LOW", color: SUCCESS, bg: "rgba(63, 185, 80, 0.15)" },
  MEDIUM: { label: "MED", color: WARNING, bg: "rgba(210, 153, 34, 0.15)" },
  HIGH: { label: "HIGH", color: DANGER, bg: "rgba(248, 81, 73, 0.15)" },
};

function makeId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

// ==========================================
// COMPONENTES DE INTERFACE
// ==========================================

function Header({ subtitle }) {
  return (
    <View style={styles.header}>
      <View>
        <Text style={styles.brand}>
          DevStudy <Text style={styles.brandTag}>{"</>"}</Text>
        </Text>
        <Text style={styles.subtitle}>// {subtitle}</Text>
      </View>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{">_"}</Text>
      </View>
    </View>
  );
}

function Stat({ number, label, highlightColor = ACCENT }) {
  return (
    <View style={styles.statCard}>
      <Text style={[styles.statNumber, { color: highlightColor }]}>
        {number}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Empty({ text }) {
  return (
    <View style={styles.emptyCard}>
      <Text style={styles.emptyText}>/* {text} */</Text>
    </View>
  );
}

function TaskCard({ task, subjectName, onToggle, onEdit, onDelete }) {
  const prio = PRIORITIES[task.priority] || PRIORITIES.MEDIUM;

  return (
    <View style={[styles.taskCard, task.done && styles.taskCardDone]}>
      <TouchableOpacity
        style={[styles.check, task.done && styles.checked]}
        onPress={() => onToggle(task.id)}
      >
        <Text style={styles.checkText}>{task.done ? "✓" : ""}</Text>
      </TouchableOpacity>
      <View style={styles.taskInfo}>
        <View style={styles.taskHeaderRow}>
          <Text style={[styles.taskTitle, task.done && styles.doneText]}>
            {task.title}
          </Text>
        </View>
        <View style={styles.taskMetaRow}>
          <View style={[styles.prioBadge, { backgroundColor: prio.bg }]}>
            <Text style={[styles.prioBadgeText, { color: prio.color }]}>
              {prio.label}
            </Text>
          </View>
          <Text style={styles.tagInline}>[{subjectName}]</Text>
          {!!task.date && (
            <Text style={styles.smallText}>• {task.date}</Text>
          )}
        </View>
      </View>
      <TouchableOpacity onPress={() => onEdit(task)} style={styles.iconButton}>
        <Text style={styles.iconText}>✎</Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => onDelete(task.id)}
        style={styles.iconButton}
      >
        <Text style={[styles.iconText, { color: DANGER }]}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}

function PomodoroWidget({
  secondsLeft,
  isRunning,
  mode,
  focusMinutes,
  onToggleTimer,
  onResetTimer,
  onSwitchMode,
}) {
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <View style={styles.pomodoroCard}>
      <View style={styles.pomodoroTop}>
        <View style={styles.pomodoroTitleRow}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: isRunning ? SUCCESS : WARNING },
            ]}
          />
          <Text style={styles.sectionTitle}>focus.timer()</Text>
        </View>
        <Text style={styles.focusTotalText}>{focusMinutes}m focados</Text>
      </View>

      <View style={styles.pomodoroModes}>
        <TouchableOpacity
          onPress={() => onSwitchMode("FOCUS")}
          style={[styles.modeBtn, mode === "FOCUS" && styles.modeBtnActive]}
        >
          <Text
            style={[
              styles.modeBtnText,
              mode === "FOCUS" && styles.modeBtnTextActive,
            ]}
          >
            25m Focus
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => onSwitchMode("BREAK")}
          style={[styles.modeBtn, mode === "BREAK" && styles.modeBtnActive]}
        >
          <Text
            style={[
              styles.modeBtnText,
              mode === "BREAK" && styles.modeBtnTextActive,
            ]}
          >
            5m Break
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.timerDisplay}>
        {mins}:{secs}
      </Text>

      <View style={styles.pomodoroControls}>
        <TouchableOpacity
          onPress={onToggleTimer}
          style={[
            styles.timerActionBtn,
            { backgroundColor: isRunning ? WARNING : SUCCESS },
          ]}
        >
          <Text style={styles.timerActionText}>
            {isRunning ? "⏸ pause()" : "▶ start()"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onResetTimer} style={styles.timerResetBtn}>
          <Text style={styles.timerResetText}>reset()</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ==========================================
// TELAS DO APLICATIVO
// ==========================================

function HomeScreen({
  tasks,
  pending,
  completed,
  progress,
  onSeeAllTasks,
  subjectNameFor,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  pomodoroProps,
}) {
  const nextTasks = tasks.filter((t) => !t.done).slice(0, 3);

  return (
    <>
      <Header subtitle="workspace.init()" />

      <View style={styles.welcome}>
        <View style={styles.statusRow}>
          <View style={[styles.statusDot, { backgroundColor: SUCCESS }]} />
          <Text style={styles.welcomeBadge}>SYSTEM READY • v2.0</Text>
        </View>
        <Text style={styles.welcomeTitle}>Olá, Dev! 🚀</Text>
        <Text style={styles.welcomeText}>
          Compile seus estudos, uma sprint de cada vez.
        </Text>
      </View>

      <PomodoroWidget {...pomodoroProps} />

      <View style={styles.statsRow}>
        <Stat
          number={String(tasks.length)}
          label="TOTAL"
          highlightColor={DARK_TEXT}
        />
        <Stat
          number={String(pending)}
          label="PENDENTES"
          highlightColor={ACCENT}
        />
        <Stat
          number={String(completed)}
          label="CONCLUÍDAS"
          highlightColor={SUCCESS}
        />
      </View>

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>{">"} Próximas tasks</Text>
        <TouchableOpacity onPress={onSeeAllTasks}>
          <Text style={styles.link}>ver_todas()</Text>
        </TouchableOpacity>
      </View>

      {nextTasks.length ? (
        nextTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            subjectName={subjectNameFor(task.subjectId)}
            onToggle={onToggleTask}
            onEdit={onEditTask}
            onDelete={onDeleteTask}
          />
        ))
      ) : (
        <Empty text="Nenhuma task pendente na fila." />
      )}

      <View style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <Text style={styles.sectionTitle}>Build Progress</Text>
          <Text style={styles.progressNumber}>{progress}%</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.smallText}>
          {completed}/{tasks.length} módulos concluídos com sucesso
        </Text>
      </View>
    </>
  );
}

function TasksScreen({
  editingTask,
  taskTitle,
  setTaskTitle,
  subjects,
  taskSubjectName,
  setTaskSubjectName,
  taskPriority,
  setTaskPriority,
  taskDate,
  setTaskDate,
  onSaveTask,
  onResetForm,
  tasks,
  filterSubject,
  setFilterSubject,
  subjectNameFor,
  onToggleTask,
  onEditTask,
  onDeleteTask,
}) {
  const filteredTasks = useMemo(() => {
    if (filterSubject === "ALL") return tasks;
    return tasks.filter((t) => t.subjectId === filterSubject);
  }, [tasks, filterSubject]);

  return (
    <>
      <Header subtitle="tasks.manage()" />
      <View style={styles.formCard}>
        <Text style={styles.sectionTitle}>
          {editingTask ? "> Editar task" : "> Nova task"}
        </Text>
        <TextInput
          value={taskTitle}
          onChangeText={setTaskTitle}
          placeholder="Ex.: Criar API REST com Node.js"
          placeholderTextColor={MUTED}
          style={styles.input}
        />

        <Text style={styles.fieldLabel}>MÓDULO / MATÉRIA</Text>
        <TextInput
          value={taskSubjectName}
          onChangeText={setTaskSubjectName}
          placeholder="Digite a matéria (Ex.: Engenharia de Software)"
          placeholderTextColor={MUTED}
          style={styles.input}
        />

        {subjects.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.chips}
          >
            {subjects.map((subject) => {
              const isSelected =
                taskSubjectName.trim().toLowerCase() ===
                subject.name.toLowerCase();
              return (
                <TouchableOpacity
                  key={subject.id}
                  onPress={() => setTaskSubjectName(subject.name)}
                  style={[styles.chip, isSelected && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      isSelected && styles.chipTextActive,
                    ]}
                  >
                    #{subject.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        <Text style={styles.fieldLabel}>PRIORIDADE</Text>
        <View style={styles.priorityRow}>
          {Object.entries(PRIORITIES).map(([key, info]) => {
            const active = taskPriority === key;
            return (
              <TouchableOpacity
                key={key}
                onPress={() => setTaskPriority(key)}
                style={[
                  styles.prioSelectBtn,
                  active && {
                    borderColor: info.color,
                    backgroundColor: info.bg,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.prioSelectText,
                    active && { color: info.color, fontWeight: "bold" },
                  ]}
                >
                  {info.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.fieldLabel}>DEADLINE (OPCIONAL)</Text>
        <TextInput
          value={taskDate}
          onChangeText={setTaskDate}
          placeholder="Ex.: 20/12/2026"
          placeholderTextColor={MUTED}
          style={styles.input}
        />

        <View style={styles.formButtons}>
          <TouchableOpacity style={styles.primaryButton} onPress={onSaveTask}>
            <Text style={styles.primaryButtonText}>
              {editingTask ? "git commit -m 'update'" : "+ Adicionar Task"}
            </Text>
          </TouchableOpacity>
          {editingTask && (
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={onResetForm}
            >
              <Text style={styles.secondaryButtonText}>Cancelar</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>
          {">"} Backlog ({filteredTasks.length})
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={[styles.chips, { marginBottom: 14, marginTop: 0 }]}
      >
        <TouchableOpacity
          onPress={() => setFilterSubject("ALL")}
          style={[styles.chip, filterSubject === "ALL" && styles.chipActive]}
        >
          <Text
            style={[
              styles.chipText,
              filterSubject === "ALL" && styles.chipTextActive,
            ]}
          >
            * Todas
          </Text>
        </TouchableOpacity>
        {subjects.map((subj) => (
          <TouchableOpacity
            key={subj.id}
            onPress={() => setFilterSubject(subj.id)}
            style={[
              styles.chip,
              filterSubject === subj.id && styles.chipActive,
            ]}
          >
            <Text
              style={[
                styles.chipText,
                filterSubject === subj.id && styles.chipTextActive,
              ]}
            >
              #{subj.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {filteredTasks.length ? (
        filteredTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            subjectName={subjectNameFor(task.subjectId)}
            onToggle={onToggleTask}
            onEdit={onEditTask}
            onDelete={onDeleteTask}
          />
        ))
      ) : (
        <Empty text="Nenhuma task encontrada para este filtro." />
      )}
    </>
  );
}

function SubjectsScreen({
  subjectName,
  setSubjectName,
  onAddSubject,
  onDeleteSubject,
  tasksBySubject,
}) {
  return (
    <>
      <Header subtitle="stack.modules()" />
      <View style={styles.formCard}>
        <Text style={styles.sectionTitle}>{">"} Novo módulo / matéria</Text>
        <TextInput
          value={subjectName}
          onChangeText={setSubjectName}
          placeholder="Ex.: Arquitetura de Software"
          placeholderTextColor={MUTED}
          style={styles.input}
        />
        <TouchableOpacity style={styles.primaryButton} onPress={onAddSubject}>
          <Text style={styles.primaryButtonText}>+ Cadastrar Módulo</Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.sectionTitle, { marginBottom: 12 }]}>
        {">"} Módulos ativos ({tasksBySubject.length})
      </Text>
      {tasksBySubject.length ? (
        tasksBySubject.map((subject) => (
          <View key={subject.id} style={styles.subjectCard}>
            <View
              style={[styles.subjectDot, { backgroundColor: subject.color }]}
            />
            <Text style={styles.subjectName}>{subject.name}</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>
                {subject.count} {subject.count === 1 ? "task" : "tasks"}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => onDeleteSubject(subject.id, subject.name)}
              style={[styles.iconButton, { marginLeft: 8 }]}
            >
              <Text style={[styles.iconText, { color: DANGER }]}>✕</Text>
            </TouchableOpacity>
          </View>
        ))
      ) : (
        <Empty text="Nenhum módulo cadastrado." />
      )}
    </>
  );
}

function NotesScreen({
  noteTitle,
  setNoteTitle,
  noteCode,
  setNoteCode,
  noteSubject,
  setNoteSubject,
  subjects,
  onSaveNote,
  notes,
  onDeleteNote,
  subjectNameFor,
}) {
  return (
    <>
      <Header subtitle="snippets.vault()" />
      <View style={styles.formCard}>
        <Text style={styles.sectionTitle}>{">"} Novo snippet / anotação</Text>
        <TextInput
          value={noteTitle}
          onChangeText={setNoteTitle}
          placeholder="Título (Ex.: Comandos básicos Git)"
          placeholderTextColor={MUTED}
          style={styles.input}
        />

        <Text style={styles.fieldLabel}>MATÉRIA RELACIONADA</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chips}
        >
          {subjects.map((subject) => (
            <TouchableOpacity
              key={subject.id}
              onPress={() => setNoteSubject(subject.id)}
              style={[
                styles.chip,
                noteSubject === subject.id && styles.chipActive,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  noteSubject === subject.id && styles.chipTextActive,
                ]}
              >
                #{subject.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.fieldLabel}>CÓDIGO OU RESUMO</Text>
        <TextInput
          value={noteCode}
          onChangeText={setNoteCode}
          placeholder="Cole seu código, comando ou resumo aqui..."
          placeholderTextColor={MUTED}
          multiline
          numberOfLines={4}
          style={[styles.input, styles.codeArea]}
        />

        <TouchableOpacity style={styles.primaryButton} onPress={onSaveNote}>
          <Text style={styles.primaryButtonText}>+ Salvar Snippet</Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.sectionTitle, { marginBottom: 12 }]}>
        {">"} Snippets salvos ({notes.length})
      </Text>
      {notes.length ? (
        notes.map((note) => (
          <View key={note.id} style={styles.noteCard}>
            <View style={styles.noteHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.noteTitle}>{note.title}</Text>
                <Text style={styles.tagInline}>
                  [{subjectNameFor(note.subjectId)}]
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => onDeleteNote(note.id)}
                style={styles.iconButton}
              >
                <Text style={[styles.iconText, { color: DANGER }]}>✕</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.codeBlock}>
              <Text style={styles.codeText}>{note.content}</Text>
            </View>
          </View>
        ))
      ) : (
        <Empty text="Nenhum snippet salvo. Guarde comandos ou resumos acima." />
      )}
    </>
  );
}

// ==========================================
// COMPONENTE PRINCIPAL APP
// ==========================================

export default function App() {
  const [tab, setTab] = useState("Início");
  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState(initialSubjects);
  const [notes, setNotes] = useState([]);
  const [focusMinutes, setFocusMinutes] = useState(0);
  const [loaded, setLoaded] = useState(false);

  // Estados do formulário de Tarefas
  const [taskTitle, setTaskTitle] = useState("");
  const [taskSubjectName, setTaskSubjectName] = useState("");
  const [taskPriority, setTaskPriority] = useState("MEDIUM");
  const [taskDate, setTaskDate] = useState("");
  const [editingTask, setEditingTask] = useState(null);
  const [filterSubject, setFilterSubject] = useState("ALL");

  // Estados de Matérias e Snippets
  const [subjectName, setSubjectName] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteCode, setNoteCode] = useState("");
  const [noteSubject, setNoteSubject] = useState("1");

  // Estados do Pomodoro
  const [pomodoroMode, setPomodoroMode] = useState("FOCUS"); // FOCUS | BREAK
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Carregar dados locais
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          const data = JSON.parse(saved);
          setTasks(Array.isArray(data.tasks) ? data.tasks : []);
          setSubjects(
            Array.isArray(data.subjects) && data.subjects.length
              ? data.subjects
              : initialSubjects
          );
          setNotes(Array.isArray(data.notes) ? data.notes : []);
          setFocusMinutes(
            typeof data.focusMinutes === "number" ? data.focusMinutes : 0
          );
        }
      } catch (error) {
        console.warn("Erro ao carregar dados:", error);
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  // Salvar dados locais
  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ tasks, subjects, notes, focusMinutes })
    ).catch((error) => console.warn("Erro ao salvar dados:", error));
  }, [tasks, subjects, notes, focusMinutes, loaded]);

  // Lógica do Timer Pomodoro
  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          if (pomodoroMode === "FOCUS") {
            setFocusMinutes((m) => m + 25);
            Alert.alert("Sprint concluída! 🎉", "+25 minutos de foco registrados.");
            return 25 * 60;
          } else {
            Alert.alert("Pausa finalizada!", "Pronto para voltar ao código?");
            return 5 * 60;
          }
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, pomodoroMode]);

  function switchPomodoroMode(newMode) {
    setTimerRunning(false);
    setPomodoroMode(newMode);
    setSecondsLeft(newMode === "FOCUS" ? 25 * 60 : 5 * 60);
  }

  function resetPomodoro() {
    setTimerRunning(false);
    setSecondsLeft(pomodoroMode === "FOCUS" ? 25 * 60 : 5 * 60);
  }

  const completed = tasks.filter((task) => task.done).length;
  const pending = tasks.length - completed;
  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  const tasksBySubject = useMemo(() => {
    return subjects.map((subject) => ({
      ...subject,
      count: tasks.filter((task) => task.subjectId === subject.id).length,
    }));
  }, [subjects, tasks]);

  function getOrCreateSubjectId(rawName) {
    const cleanName = rawName.trim() || "Geral";
    const existing = subjects.find(
      (s) => s.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (existing) {
      return existing.id;
    }

    const colors = [ACCENT, PURPLE, SUCCESS, WARNING, "#EC4899"];
    const newSubject = {
      id: makeId(),
      name: cleanName,
      color: colors[subjects.length % colors.length],
    };
    setSubjects((current) => [...current, newSubject]);
    return newSubject.id;
  }

  function saveTask() {
    const title = taskTitle.trim();
    if (!title) {
      Alert.alert("Erro de sintaxe", "Informe o título da task.");
      return;
    }

    const subjectId = getOrCreateSubjectId(taskSubjectName);

    const taskData = {
      id: editingTask || makeId(),
      title,
      subjectId,
      priority: taskPriority,
      date: taskDate.trim(),
      done: editingTask
        ? !!tasks.find((t) => t.id === editingTask)?.done
        : false,
    };

    if (editingTask) {
      setTasks((current) =>
        current.map((t) => (t.id === editingTask ? taskData : t))
      );
    } else {
      setTasks((current) => [taskData, ...current]);
    }
    resetTaskForm();
  }

  function resetTaskForm() {
    setTaskTitle("");
    setTaskDate("");
    setTaskSubjectName("");
    setTaskPriority("MEDIUM");
    setEditingTask(null);
  }

  function startEdit(task) {
    setEditingTask(task.id);
    setTaskTitle(task.title);
    const subj = subjects.find((s) => s.id === task.subjectId);
    setTaskSubjectName(subj ? subj.name : "");
    setTaskPriority(task.priority || "MEDIUM");
    setTaskDate(task.date || "");
    setTab("Tarefas");
  }

  function deleteTask(id) {
    Alert.alert("Remover task", "Deseja deletar este registro?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Deletar",
        style: "destructive",
        onPress: () =>
          setTasks((current) => current.filter((t) => t.id !== id)),
      },
    ]);
  }

  function addSubject() {
    const name = subjectName.trim();
    if (!name) {
      Alert.alert("Erro de sintaxe", "Informe o nome do módulo/matéria.");
      return;
    }
    const exists = subjects.some(
      (s) => s.name.toLowerCase() === name.toLowerCase()
    );
    if (exists) {
      Alert.alert("Duplicado", "Esse módulo já está cadastrado.");
      return;
    }
    const colors = [ACCENT, PURPLE, SUCCESS, WARNING, "#EC4899"];
    const subject = {
      id: makeId(),
      name,
      color: colors[subjects.length % colors.length],
    };
    setSubjects((current) => [...current, subject]);
    setSubjectName("");
  }

  function deleteSubject(id, name) {
    Alert.alert(
      "Remover módulo",
      `Deseja remover "${name}"? As tarefas vinculadas ficarão como [Geral].`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Remover",
          style: "destructive",
          onPress: () => {
            setSubjects((current) => current.filter((s) => s.id !== id));
            if (filterSubject === id) setFilterSubject("ALL");
          },
        },
      ]
    );
  }

  function saveNote() {
    if (!noteTitle.trim() || !noteCode.trim()) {
      Alert.alert("Campos vazios", "Preencha o título e o conteúdo do snippet.");
      return;
    }
    const newNote = {
      id: makeId(),
      title: noteTitle.trim(),
      content: noteCode.trim(),
      subjectId: noteSubject || subjects[0]?.id || "1",
    };
    setNotes((current) => [newNote, ...current]);
    setNoteTitle("");
    setNoteCode("");
  }

  function deleteNote(id) {
    Alert.alert("Excluir snippet", "Deseja apagar esta anotação?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: () =>
          setNotes((current) => current.filter((n) => n.id !== id)),
      },
    ]);
  }

  function toggleTask(id) {
    setTasks((current) =>
      current.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  }

  function subjectNameFor(id) {
    return subjects.find((s) => s.id === id)?.name || "Geral";
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={BG} />
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {tab === "Início" && (
          <HomeScreen
            tasks={tasks}
            pending={pending}
            completed={completed}
            progress={progress}
            onSeeAllTasks={() => setTab("Tarefas")}
            subjectNameFor={subjectNameFor}
            onToggleTask={toggleTask}
            onEditTask={startEdit}
            onDeleteTask={deleteTask}
            pomodoroProps={{
              secondsLeft,
              isRunning: timerRunning,
              mode: pomodoroMode,
              focusMinutes,
              onToggleTimer: () => setTimerRunning((r) => !r),
              onResetTimer: resetPomodoro,
              onSwitchMode: switchPomodoroMode,
            }}
          />
        )}

        {tab === "Tarefas" && (
          <TasksScreen
            editingTask={editingTask}
            taskTitle={taskTitle}
            setTaskTitle={setTaskTitle}
            subjects={subjects}
            taskSubjectName={taskSubjectName}
            setTaskSubjectName={setTaskSubjectName}
            taskPriority={taskPriority}
            setTaskPriority={setTaskPriority}
            taskDate={taskDate}
            setTaskDate={setTaskDate}
            onSaveTask={saveTask}
            onResetForm={resetTaskForm}
            tasks={tasks}
            filterSubject={filterSubject}
            setFilterSubject={setFilterSubject}
            subjectNameFor={subjectNameFor}
            onToggleTask={toggleTask}
            onEditTask={startEdit}
            onDeleteTask={deleteTask}
          />
        )}

        {tab === "Matérias" && (
          <SubjectsScreen
            subjectName={subjectName}
            setSubjectName={setSubjectName}
            onAddSubject={addSubject}
            onDeleteSubject={deleteSubject}
            tasksBySubject={tasksBySubject}
          />
        )}

        {tab === "Notas" && (
          <NotesScreen
            noteTitle={noteTitle}
            setNoteTitle={setNoteTitle}
            noteCode={noteCode}
            setNoteCode={setNoteCode}
            noteSubject={noteSubject}
            setNoteSubject={setNoteSubject}
            subjects={subjects}
            onSaveNote={saveNote}
            notes={notes}
            onDeleteNote={deleteNote}
            subjectNameFor={subjectNameFor}
          />
        )}
      </ScrollView>

      <View style={styles.navBar}>
        {[
          { key: "Início", label: "~/home" },
          { key: "Tarefas", label: "~/tasks" },
          { key: "Matérias", label: "~/stack" },
          { key: "Notas", label: "~/notes" },
        ].map((item) => (
          <TouchableOpacity
            key={item.key}
            onPress={() => setTab(item.key)}
            activeOpacity={0.7}
            style={[styles.navItem, tab === item.key && styles.navItemActive]}
          >
            <Text
              style={[styles.navText, tab === item.key && styles.navTextActive]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

// ==========================================
// ESTILOS (DARK IDE THEME)
// ==========================================

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BG,
  },
  container: {
    padding: 20,
    paddingBottom: 110,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    marginTop: 10,
  },
  brand: {
    fontSize: 22,
    fontWeight: "bold",
    color: DARK_TEXT,
    fontFamily: MONO,
  },
  brandTag: {
    color: ACCENT,
  },
  subtitle: {
    fontSize: 12,
    color: SUCCESS,
    fontFamily: MONO,
    marginTop: 2,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: ACCENT,
    fontWeight: "bold",
    fontSize: 15,
    fontFamily: MONO,
  },
  welcome: {
    backgroundColor: CARD,
    padding: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    marginBottom: 16,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  welcomeBadge: {
    fontSize: 10,
    fontFamily: MONO,
    color: ACCENT,
    fontWeight: "bold",
  },
  welcomeTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: DARK_TEXT,
    marginBottom: 4,
  },
  welcomeText: {
    fontSize: 13,
    color: MUTED,
  },
  pomodoroCard: {
    backgroundColor: CARD,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    marginBottom: 16,
  },
  pomodoroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  pomodoroTitleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  focusTotalText: {
    fontSize: 11,
    fontFamily: MONO,
    color: PURPLE,
  },
  pomodoroModes: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: BG,
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: "center",
  },
  modeBtnActive: {
    borderColor: ACCENT,
    backgroundColor: "rgba(56, 189, 248, 0.15)",
  },
  modeBtnText: {
    fontSize: 11,
    fontFamily: MONO,
    color: MUTED,
  },
  modeBtnTextActive: {
    color: ACCENT,
    fontWeight: "bold",
  },
  timerDisplay: {
    fontSize: 36,
    fontWeight: "bold",
    fontFamily: MONO,
    color: DARK_TEXT,
    textAlign: "center",
    marginVertical: 6,
    letterSpacing: 2,
  },
  pomodoroControls: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  timerActionBtn: {
    flex: 2,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  timerActionText: {
    color: BG,
    fontFamily: MONO,
    fontWeight: "bold",
    fontSize: 13,
  },
  timerResetBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: BG,
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: "center",
  },
  timerResetText: {
    color: MUTED,
    fontFamily: MONO,
    fontSize: 13,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: CARD,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 22,
    fontWeight: "bold",
    fontFamily: MONO,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 10,
    fontFamily: MONO,
    color: MUTED,
    letterSpacing: 0.8,
  },
  sectionHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: DARK_TEXT,
    fontFamily: MONO,
  },
  link: {
    fontSize: 12,
    color: ACCENT,
    fontFamily: MONO,
  },
  taskCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CARD,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    marginBottom: 10,
  },
  taskCardDone: {
    opacity: 0.6,
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: ACCENT,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  checked: {
    backgroundColor: SUCCESS,
    borderColor: SUCCESS,
  },
  checkText: {
    color: BG,
    fontSize: 13,
    fontWeight: "bold",
  },
  taskInfo: {
    flex: 1,
  },
  taskHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
  },
  taskTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: DARK_TEXT,
  },
  doneText: {
    textDecorationLine: "line-through",
    color: MUTED,
  },
  taskMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  prioBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  prioBadgeText: {
    fontSize: 9,
    fontFamily: MONO,
    fontWeight: "bold",
  },
  tagInline: {
    color: PURPLE,
    fontFamily: MONO,
    fontSize: 11,
  },
  smallText: {
    fontSize: 11,
    color: MUTED,
  },
  iconButton: {
    padding: 6,
    marginLeft: 2,
  },
  iconText: {
    color: MUTED,
    fontSize: 15,
  },
  emptyCard: {
    backgroundColor: CARD,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    borderStyle: "dashed",
    alignItems: "center",
    marginBottom: 16,
  },
  emptyText: {
    color: MUTED,
    fontSize: 12,
    fontFamily: MONO,
    textAlign: "center",
  },
  progressCard: {
    backgroundColor: CARD,
    padding: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    marginTop: 8,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  progressNumber: {
    fontSize: 20,
    fontWeight: "bold",
    color: SUCCESS,
    fontFamily: MONO,
  },
  progressTrack: {
    height: 8,
    backgroundColor: BG,
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 8,
    borderWidth: 1,
    borderColor: BORDER,
  },
  progressFill: {
    height: "100%",
    backgroundColor: SUCCESS,
  },
  formCard: {
    backgroundColor: CARD,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    marginBottom: 20,
  },
  input: {
    backgroundColor: BG,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 12,
    fontSize: 13,
    color: DARK_TEXT,
    marginTop: 8,
  },
  codeArea: {
    minHeight: 90,
    textAlignVertical: "top",
    fontFamily: MONO,
    fontSize: 12,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: "bold",
    fontFamily: MONO,
    color: MUTED,
    marginTop: 14,
    marginBottom: 2,
    letterSpacing: 0.8,
  },
  chips: {
    flexDirection: "row",
    marginTop: 10,
    marginBottom: 4,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: BG,
    borderWidth: 1,
    borderColor: BORDER,
    marginRight: 8,
  },
  chipActive: {
    backgroundColor: "rgba(56, 189, 248, 0.15)",
    borderColor: ACCENT,
  },
  chipText: {
    fontSize: 12,
    fontFamily: MONO,
    color: MUTED,
  },
  chipTextActive: {
    color: ACCENT,
    fontWeight: "bold",
  },
  priorityRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  prioSelectBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: BG,
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: "center",
  },
  prioSelectText: {
    fontSize: 11,
    fontFamily: MONO,
    color: MUTED,
  },
  formButtons: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: ACCENT,
    padding: 13,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 12,
  },
  primaryButtonText: {
    color: BG,
    fontWeight: "bold",
    fontFamily: MONO,
    fontSize: 13,
  },
  secondaryButton: {
    backgroundColor: BG,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 13,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 12,
  },
  secondaryButtonText: {
    color: DARK_TEXT,
    fontFamily: MONO,
    fontSize: 13,
  },
  subjectCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CARD,
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    marginBottom: 10,
  },
  subjectDot: {
    width: 10,
    height: 10,
    borderRadius: 3,
    marginRight: 12,
  },
  subjectName: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: DARK_TEXT,
  },
  countBadge: {
    backgroundColor: BG,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: BORDER,
  },
  countBadgeText: {
    fontSize: 11,
    fontFamily: MONO,
    color: ACCENT,
  },
  noteCard: {
    backgroundColor: CARD,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    marginBottom: 12,
  },
  noteHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  noteTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: DARK_TEXT,
    marginBottom: 2,
  },
  codeBlock: {
    backgroundColor: BG,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: BORDER,
  },
  codeText: {
    fontFamily: MONO,
    fontSize: 12,
    color: SUCCESS,
    lineHeight: 18,
  },
  navBar: {
    flexDirection: "row",
    backgroundColor: CARD,
    paddingTop: 10,
    paddingBottom: 22,
    paddingHorizontal: 10,
    borderTopWidth: 1,
    borderTopColor: BORDER,
  },
  navItem: {
    flex: 1,
    paddingVertical: 9,
    alignItems: "center",
    borderRadius: 8,
    outlineStyle: "none",
  },
  navItemActive: {
    backgroundColor: "rgba(56, 189, 248, 0.15)",
  },
  navText: {
    fontSize: 11,
    fontFamily: MONO,
    color: MUTED,
    fontWeight: "600",
  },
  navTextActive: {
    color: ACCENT,
    fontWeight: "bold",
  },
});
