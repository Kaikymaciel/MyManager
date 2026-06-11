import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  Alert // <-- Importamos o Alert para as mensagens
} from 'react-native';
import { router } from 'expo-router';

// Importa o banco de dados
import db from '../database/database';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Controle para saber se a tela está no modo "Login" ou "Criar Conta"
  const [isRegistering, setIsRegistering] = useState(false);

  // FUNÇÃO PRINCIPAL (CRIAR CONTA OU ENTRAR)
  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert("Ops!", "Por favor, preencha e-mail e senha!");
      return;
    }

    try {
      if (isRegistering) {
        // LÓGICA DE CRIAR CONTA
        // Tenta inserir o usuário no banco
        await db.runAsync(
          'INSERT INTO users (email, password) VALUES (?, ?)',
          [email.toLowerCase(), password]
        );
        
        Alert.alert("Sucesso!", "Conta criada! Agora você já pode entrar.");
        setIsRegistering(false); // Volta para a tela de login automaticamente
        setPassword(''); // Limpa a senha por segurança
        
      } else {
        // LÓGICA DE LOGIN
        // Procura no banco um usuário com esse e-mail e senha
        const user = await db.getFirstAsync(
          'SELECT * FROM users WHERE email = ? AND password = ?',
          [email.toLowerCase(), password]
        );

        if (user) {
          // Achou o usuário! Vai para o Dashboard
          router.replace('/(tabs)');
        } else {
          Alert.alert("Erro", "E-mail ou senha incorretos!");
        }
      }
    } catch (error: any) {
      // Se der erro ao criar conta, geralmente é porque o e-mail já existe (UNIQUE constraint)
      if (error.message.includes('UNIQUE constraint failed')) {
        Alert.alert("Erro", "Este e-mail já está cadastrado!");
      } else {
        console.log("Erro de autenticação:", error);
        Alert.alert("Erro", "Ocorreu um problema inesperado.");
      }
    }
  };

  // A SUA IDEIA GENIAL AQUI!
  const handleForgotPassword = () => {
    Alert.alert(
      "Recuperação de Senha", 
      "Por favor, entre em contato com a nossa equipe de suporte pelo e-mail suporte@empresa.com para redefinir sua senha! 😅",
      [{ text: "Entendi" }]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.content}>
          
          {/* LOGO TEXTO */}
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>My Manager</Text>
            <Text style={styles.subtitle}>
              {isRegistering ? "Crie sua conta para começar" : "Gerencie seus projetos com eficiência"}
            </Text>
          </View>

          {/* INPUTS */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="E-mail"
              placeholderTextColor="#94a3b8"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            
            <TextInput
              style={styles.input}
              placeholder="Senha"
              placeholderTextColor="#94a3b8"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          {/* BOTÃO PRINCIPAL */}
          <TouchableOpacity style={styles.loginButton} onPress={handleAuth}>
            <Text style={styles.loginButtonText}>
              {isRegistering ? "Cadastrar" : "Entrar"}
            </Text>
          </TouchableOpacity>

          {/* RODAPÉ */}
          <View style={styles.footer}>
            
            {/* Esconde o "Esqueceu a senha" se estiver na tela de registro */}
            {!isRegistering && (
              <TouchableOpacity onPress={handleForgotPassword}>
                <Text style={styles.footerText}>Esqueceu sua senha?</Text>
              </TouchableOpacity>
            )}
            
            <View style={styles.divider} />
            
            {/* BOTÃO DE TROCAR MODO (Login <-> Registro) */}
            <TouchableOpacity onPress={() => setIsRegistering(!isRegistering)}>
              <Text style={styles.createAccountText}>
                {isRegistering ? "Já tenho uma conta (Fazer Login)" : "Criar nova conta"}
              </Text>
            </TouchableOpacity>
            
          </View>

        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 25,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },
  logoText: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 16,
    color: '#94a3b8',
    textAlign: 'center',
  },
  inputContainer: {
    gap: 16,
    marginBottom: 30,
  },
  input: {
    backgroundColor: '#1e293b',
    borderRadius: 14,
    padding: 16,
    color: '#fff',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  loginButton: {
    backgroundColor: '#3b82f6',
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  footer: {
    marginTop: 40,
    alignItems: 'center',
    gap: 15,
  },
  footerText: {
    color: '#94a3b8',
    fontSize: 15,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#334155',
    width: '50%',
  },
  createAccountText: {
    color: '#3b82f6',
    fontSize: 15,
    fontWeight: 'bold',
  }
});