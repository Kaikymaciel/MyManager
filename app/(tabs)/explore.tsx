import React, { useState, useCallback } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from '@react-navigation/native'; 

import db from '../../database/database'; 

export default function ExploreScreen() {
  const [stats, setStats] = useState({
    total: 0,
    concluidas: 0,
    emProgresso: 0,
    pendentes: 0,
  });

  useFocusEffect(
    useCallback(() => {
      loadDashboardStats();
    }, [])
  );

  const loadDashboardStats = async () => {
    try {
      // Busca apenas as tarefas, não precisamos mais buscar as colunas
      const tarefas: any[] = await db.getAllAsync('SELECT * FROM tasks');

      // Filtra pelo ID exato das colunas fixas ('1' = Pendente, '2' = Progresso, '3' = Concluído)
      const totalPendentes = tarefas.filter((t: any) => t.column_id === '1').length;
      const totalEmProgresso = tarefas.filter((t: any) => t.column_id === '2').length;
      const totalConcluidas = tarefas.filter((t: any) => t.column_id === '3').length;

      setStats({
        total: tarefas.length,
        pendentes: totalPendentes,
        emProgresso: totalEmProgresso,
        concluidas: totalConcluidas,
      });

    } catch (error) {
      console.log('Erro ao carregar os dados do Dashboard:', error);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Dashboard</Text>

      {/* CARD 1 */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📋 Tarefas Totais</Text>
        <Text style={styles.cardValue}>{stats.total}</Text>
      </View>

      {/* CARD 2 */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>✅ Concluídas</Text>
        <Text style={styles.cardValue}>{stats.concluidas}</Text>
      </View>

      {/* CARD 3 */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>⏳ Em Progresso</Text>
        <Text style={styles.cardValue}>{stats.emProgresso}</Text>
      </View>

      {/* CARD 4 */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📝 Pendentes</Text>
        <Text style={styles.cardValue}>{stats.pendentes}</Text>
      </View>

      {/* SOBRE */}
      <View style={styles.aboutCard}>
        <Text style={styles.aboutTitle}>Sobre o Projeto</Text>
        <Text style={styles.aboutText}>
          O My Manager é um aplicativo desenvolvido para auxiliar no
          gerenciamento de tarefas, organização de atividades e acompanhamento
          de projetos de forma simples e intuitiva. O sistema permite criar
          colunas personalizadas, adicionar tarefas e acompanhar o andamento das
          atividades, proporcionando uma experiência prática e eficiente para
          organização pessoal ou em equipe.
        </Text>
      </View>

      {/* EQUIPE */}
      <View style={styles.aboutCard}>
        <Text style={styles.aboutTitle}>Desenvolvedores</Text>
        <Text style={styles.aboutText}>
          • Luis Gustavo{"\n"}• Ryan Vitor{"\n"}• Luiz Gabriel{"\n"}• Kaiky Maciel{"\n"}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f172a", padding: 20, paddingTop: 50 },
  title: { fontSize: 32, fontWeight: "bold", color: "#fff", marginBottom: 25 },
  card: { backgroundColor: "#1e293b", padding: 20, borderRadius: 18, marginBottom: 18 },
  cardTitle: { color: "#94a3b8", fontSize: 18, marginBottom: 10 },
  cardValue: { color: "#fff", fontSize: 36, fontWeight: "bold" },
  aboutCard: { backgroundColor: "#1e293b", padding: 20, borderRadius: 18, marginTop: 10 },
  aboutTitle: { color: "#fff", fontSize: 22, fontWeight: "bold", marginBottom: 12 },
  aboutText: { color: "#cbd5e1", fontSize: 16, lineHeight: 24 },
});