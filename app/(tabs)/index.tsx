import 'react-native-gesture-handler';

import React, {
  useEffect,
  useState
} from 'react';

import {
  Modal,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

import { GestureHandlerRootView } from 'react-native-gesture-handler';

// IMPORTAÇÃO DO BANCO DE DADOS (Substitui o AsyncStorage)
import db from '../../database/database';

import Column from '../../components/Column';

export default function Home() {

  const [columns, setColumns] = useState<any[]>([]);
  
  // Controle para evitar salvar dados vazios antes de carregar o banco
  const [isLoaded, setIsLoaded] = useState(false); 

  const [modalVisible, setModalVisible] = useState(false);

  const [newColumnName, setNewColumnName] = useState('');

  // CARREGAR DADOS AO INICIAR
  useEffect(() => {
    loadColumns();
  }, []);

  // SALVAR AUTOMATICAMENTE (Apenas se já terminou de carregar)
  useEffect(() => {
    if (isLoaded) {
      saveColumns(columns);
    }
  }, [columns, isLoaded]);

  const loadColumns = async () => {
    try {
      // 1. Busca colunas e tarefas do SQLite
      const dbColumns = await db.getAllAsync('SELECT * FROM columns');
      const dbTasks = await db.getAllAsync('SELECT * FROM tasks');

      if (dbColumns.length > 0) {
        // 2. Remonta o formato exato que a sua UI atual espera, agora com a cor!
        const formattedColumns = dbColumns.map((col: any) => ({
          id: col.id,
          title: col.title,
          cards: dbTasks
            .filter((task: any) => task.column_id === col.id)
            .map((t: any) => ({ 
              id: t.id, 
              task: t.task,
              tagColor: t.tag_color || '#94a3b8' // <-- LÊ A COR DO BANCO OU USA CINZA
            }))
        }));
        
        setColumns(formattedColumns);
        
      } else {
        // DADOS INICIAIS (Agora com cores padrão)
        setColumns([
          {
            id: '1',
            title: 'A Fazer',
            cards: [
              {
                id: '101',
                task: 'Estudar React Native',
                tagColor: '#3b82f6' // Azul
              },
              {
                id: '102',
                task: 'Configurar Firebase',
                tagColor: '#ef4444' // Vermelho
              },
            ],
          },
          {
            id: '2',
            title: 'Em Progresso',
            cards: [
              {
                id: '103',
                task: 'Criar layout do app',
                tagColor: '#f59e0b' // Amarelo
              },
            ],
          },
          {
            id: '3',
            title: 'Concluído',
            cards: [],
          },
        ]);
      }
    } catch (error) {
      console.log('Erro ao carregar do SQLite:', error);
    } finally {
      setIsLoaded(true); // Finalizou o carregamento, libera o salvamento automático
    }
  };

  const saveColumns = async (updatedColumns: any[]) => {
    try {
      // Limpa as tabelas para espelhar exatamente o estado atual da tela
      await db.execAsync(`
        DELETE FROM tasks;
        DELETE FROM columns;
      `);

      // Insere as colunas e as tarefas atuais
      for (const col of updatedColumns) {
        await db.runAsync(
          'INSERT INTO columns (id, title) VALUES (?, ?)',
          [col.id, col.title]
        );

        for (const card of col.cards) {
          // SALVA A COR NO BANCO JUNTO COM A TAREFA
          await db.runAsync(
            'INSERT INTO tasks (id, column_id, task, tag_color) VALUES (?, ?, ?, ?)',
            [card.id, col.id, card.task, card.tagColor || '#94a3b8']
          );
        }
      }
    } catch (error) {
      console.log('Erro ao salvar no SQLite:', error);
    }
  };

  const addColumn = () => {

    if (!newColumnName.trim()) return;

    const newColumn = {
      id: Date.now().toString(),
      title: newColumnName,
      cards: []
    };

    setColumns([
      ...columns,
      newColumn
    ]);

    setNewColumnName('');

    setModalVisible(false);
  };

  const deleteColumn = (columnId: string) => {

    const filteredColumns = columns.filter(
      (column) => column.id !== columnId
    );

    setColumns(filteredColumns);
  };

  return (

    <GestureHandlerRootView style={{ flex: 1 }}>

      <SafeAreaView style={styles.container}>

        <StatusBar barStyle="light-content" />

        <View style={styles.topBar}>

          <Text style={styles.header}>
            My Manager
          </Text>

          <TouchableOpacity
            style={styles.addColumnButton}
            onPress={() => setModalVisible(true)}
          >

            <Text style={styles.addColumnButtonText}>
              + Coluna
            </Text>

          </TouchableOpacity>

        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.board}
        >

          {columns.map((column) => (

            <View key={column.id}>

              {/* AQUI ESTÁ A PROTEÇÃO: O BOTÃO ✕ SÓ APARECE EM COLUNAS NÃO-FIXAS */}
              {column.id !== '1' && column.id !== '2' && column.id !== '3' && (
                <TouchableOpacity
                  style={styles.deleteColumn}
                  onPress={() => deleteColumn(column.id)}
                >
                  <Text style={styles.deleteColumnText}>
                    ✕
                  </Text>
                </TouchableOpacity>
              )}

              <Column
                column={column}
                columns={columns}
                setColumns={setColumns}
              />

            </View>

          ))}

        </ScrollView>

        <Modal
          visible={modalVisible}
          animationType="slide"
          transparent
        >

          <View style={styles.modalBackground}>

            <View style={styles.modal}>

              <Text style={styles.modalTitle}>
                Nova Coluna
              </Text>

              <TextInput
                placeholder="Nome da coluna"
                placeholderTextColor="#999"
                value={newColumnName}
                onChangeText={setNewColumnName}
                style={styles.input}
              />

              <TouchableOpacity
                style={styles.createButton}
                onPress={addColumn}
              >

                <Text style={styles.createButtonText}>
                  Criar Coluna
                </Text>

              </TouchableOpacity>

            </View>

          </View>

        </Modal>

      </SafeAreaView>

    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    paddingTop: 50
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20
  },
  header: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#fff'
  },
  addColumnButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12
  },
  addColumnButtonText: {
    color: '#fff',
    fontWeight: 'bold'
  },
  board: {
    paddingHorizontal: 15,
    paddingBottom: 30
  },
  deleteColumn: {
    position: 'absolute',
    top: 10,
    right: 25,
    zIndex: 999,
    backgroundColor: '#ef4444',
    width: 28,
    height: 28,
    borderRadius: 99,
    justifyContent: 'center',
    alignItems: 'center'
  },
  deleteColumnText: {
    color: '#fff',
    fontWeight: 'bold'
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modal: {
    width: '85%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20
  },
  input: {
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    padding: 14,
    marginBottom: 20
  },
  createButton: {
    backgroundColor: '#3b82f6',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center'
  },
  createButtonText: {
    color: '#fff',
    fontWeight: 'bold'
  }
});