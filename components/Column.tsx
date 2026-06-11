import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

// Paleta de cores para o usuário escolher
const TAG_COLORS = [
  '#94a3b8', // Cinza (Sem urgência)
  '#ef4444', // Vermelho (Urgente)
  '#f59e0b', // Amarelo/Laranja (Atenção)
  '#10b981', // Verde (Trabalho/Concluído)
  '#3b82f6', // Azul (Estudos/Pessoal)
  '#a855f7', // Roxo (Ideias)
];

export default function Column({ column, columns, setColumns }: any) {
  const [newTask, setNewTask] = useState('');
  const [selectedColor, setSelectedColor] = useState(TAG_COLORS[0]);

  const addTask = () => {
    if (!newTask.trim()) return;

    const updated = columns.map((col: any) => {
      if (col.id === column.id) {
        return {
          ...col,
          cards: [
            ...col.cards,
            {
              id: Date.now().toString(),
              task: newTask,
              tagColor: selectedColor // <-- Salva a cor escolhida no card
            }
          ]
        };
      }
      return col;
    });

    setColumns(updated);
    setNewTask('');
    setSelectedColor(TAG_COLORS[0]); // Reseta para cinza após criar
  };

  const deleteColumn = () => {
    setColumns(columns.filter((col: any) => col.id !== column.id));
  };

  const deleteCard = (cardId: string) => {
    const updated = columns.map((col: any) => {
      if (col.id === column.id) {
        return { ...col, cards: col.cards.filter((c: any) => c.id !== cardId) };
      }
      return col;
    });
    setColumns(updated);
  };

  const moveCard = (cardId: string, direction: 'left' | 'right') => {
    const currentIndex = columns.findIndex((col: any) => col.id === column.id);
    const targetIndex = direction === 'left' ? currentIndex - 1 : currentIndex + 1;

    if (targetIndex < 0 || targetIndex >= columns.length) return;

    const updated = [...columns];
    const currentColumn = updated[currentIndex];
    const targetColumn = updated[targetIndex];
    const cardToMove = currentColumn.cards.find((c: any) => c.id === cardId);

    if (!cardToMove) return;

    currentColumn.cards = currentColumn.cards.filter((c: any) => c.id !== cardId);
    targetColumn.cards.push(cardToMove);
    setColumns(updated);
  };

  return (
    <View style={styles.column}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.title}>{column.title}</Text>
        <View style={styles.right}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{column.cards.length}</Text>
          </View>
          {column.id !== '1' && column.id !== '2' && column.id !== '3' && (
            <TouchableOpacity onPress={deleteColumn}>
              <Text style={styles.deleteColumn}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* CARDS */}
      <ScrollView style={styles.cardsArea} showsVerticalScrollIndicator={false}>
        {column.cards.map((card: any) => (
          <View key={card.id} style={styles.card}>
            
            {/* A ETIQUETA COLORIDA AQUI! */}
            <View style={[styles.tagBar, { backgroundColor: card.tagColor || '#94a3b8' }]} />

            <Text style={styles.cardText}>{card.task}</Text>

            <View style={styles.cardActions}>
              <TouchableOpacity onPress={() => moveCard(card.id, 'left')}>
                <Text style={styles.moveButton}>◀</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => deleteCard(card.id)}>
                <Text style={styles.deleteCard}>✕</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => moveCard(card.id, 'right')}>
                <Text style={styles.moveButton}>▶</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* INPUT E SELETOR DE CORES */}
      <View style={styles.inputArea}>
        <TextInput
          placeholder="Nova tarefa..."
          placeholderTextColor="#94a3b8"
          value={newTask}
          onChangeText={setNewTask}
          style={styles.input}
        />
        
        {/* PALETA DE CORES */}
        <View style={styles.colorPickerArea}>
          {TAG_COLORS.map((color) => (
            <TouchableOpacity
              key={color}
              onPress={() => setSelectedColor(color)}
              style={[
                styles.colorCircle,
                { backgroundColor: color },
                selectedColor === color && styles.colorCircleSelected
              ]}
            />
          ))}
        </View>

        <TouchableOpacity style={styles.addButton} onPress={addTask}>
          <Text style={styles.addButtonText}>+ Adicionar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  column: { width: 300, backgroundColor: '#1e293b', borderRadius: 20, padding: 15, marginRight: 15, minHeight: 550 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15, alignItems: 'center' },
  title: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  right: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  badge: { backgroundColor: '#334155', width: 26, height: 26, borderRadius: 99, justifyContent: 'center', alignItems: 'center' },
  badgeText: { color: '#fff', fontWeight: 'bold' },
  deleteColumn: { color: '#ef4444', fontSize: 18, fontWeight: 'bold' },
  cardsArea: { flex: 1, marginBottom: 10 },
  
  // Estilo do Cartão e Etiqueta
  card: { backgroundColor: '#fff', padding: 12, borderRadius: 12, marginBottom: 10 },
  tagBar: { width: 45, height: 6, borderRadius: 3, marginBottom: 8 }, 
  cardText: { color: '#0f172a', marginBottom: 12 },
  
  cardActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  moveButton: { color: '#3b82f6', fontWeight: 'bold', fontSize: 18 },
  deleteCard: { color: '#ef4444', fontWeight: 'bold', fontSize: 18 },
  
  // Área de Input e Cores
  inputArea: { marginTop: 'auto' },
  input: { backgroundColor: '#334155', borderRadius: 12, padding: 10, color: '#fff', marginBottom: 10 },
  colorPickerArea: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, paddingHorizontal: 5 },
  colorCircle: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: 'transparent' },
  colorCircleSelected: { borderColor: '#fff', transform: [{ scale: 1.2 }] },
  addButton: { backgroundColor: '#3b82f6', padding: 10, borderRadius: 12, alignItems: 'center' },
  addButtonText: { color: '#fff', fontWeight: 'bold' }
});