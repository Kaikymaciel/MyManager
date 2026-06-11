import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
// Importa o nosso banco de dados limpo
import db from '../database/database';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  
  // Controle de barreira
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function prepareDatabase() {
      try {
        await db.execAsync(`
          /* TABELA DE USUÁRIOS (NOVA) */
          CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
          );

          /* TABELAS DO BOARD */
          CREATE TABLE IF NOT EXISTS columns (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL
          );
          
          CREATE TABLE IF NOT EXISTS tasks (
            id TEXT PRIMARY KEY,
            column_id TEXT NOT NULL,
            task TEXT NOT NULL,
            FOREIGN KEY(column_id) REFERENCES columns(id)
          );
        `);

        // TRUQUE: Tenta adicionar a coluna 'tag_color' nas tarefas que já existem.
        // Se a coluna já existir (porque o app rodou 2x), ele ignora o erro e segue.
        try {
          await db.execAsync("ALTER TABLE tasks ADD COLUMN tag_color TEXT;");
        } catch (e) {
          // A coluna já existe, tudo certo!
        }

        console.log('✅ Banco de dados pronto para uso!');
      } catch (error) {
        console.log('❌ Erro ao criar tabelas:', error);
      } finally {
        setIsReady(true); 
      }
    }

    prepareDatabase();
  }, []);

  // Barreira: Enquanto o banco não estiver pronto, mostra o ActivityIndicator
  if (!isReady) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0f172a', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        {/* Adicione esta linha para a nova tela de login: */}
        <Stack.Screen name="index" options={{ headerShown: false }} /> 
        
        {/* O restante continua igual: */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}