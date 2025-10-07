# 📚 Exemplos de Uso

Esta pasta contém exemplos práticos de como usar a API de transcrição com diarização.

## 📋 Lista de Exemplos

### 1. 🧪 test-diarization.js
**Script de teste automatizado**

Valida se a diarização está funcionando corretamente.

**Como usar:**
```bash
npm install socket.io-client
node examples/test-diarization.js
```

**O que testa:**
- ✅ Conexão WebSocket
- ✅ Início de sessão de transcrição
- ✅ Estrutura de dados recebida
- ✅ Informações de speaker
- ✅ Formato de palavras (words)

**Saída esperada:**
```
✅ Conexão WebSocket: PASSOU
✅ Início de sessão: PASSOU
✅ Campo transcript: PASSOU
✅ Campo isFinal: PASSOU
✅ Campo confidence: PASSOU
✅ Speaker ID válido: PASSOU
```

---

### 2. 📊 diarization-example.js
**Exemplo de processamento de transcrições**

Mostra como processar e exibir estatísticas por speaker.

**Como usar:**
```bash
npm install socket.io-client
node examples/diarization-example.js
```

**Funcionalidades:**
- Rastreamento de todos os speakers detectados
- Contagem de falas por speaker
- Cálculo de confiança média por speaker
- Exibição de estatísticas finais

**Saída de exemplo:**
```
================================================================================
⏰ Timestamp: 14:30:15
👤 Speaker 0
💬 Transcrição: Olá, como você está?
📊 Confiança: 95.3%
================================================================================

📊 ESTATÍSTICAS POR SPEAKER
================================================================================

👤 Speaker 0:
   - Total de falas: 5
   - Confiança média: 94.2%
   - Última fala: "Até logo!"

👤 Speaker 1:
   - Total de falas: 4
   - Confiança média: 92.8%
   - Última fala: "Tchau!"
```

---

### 3. 🎨 custom-diarization-client.html
**Interface web com visualização por speaker**

Cliente HTML standalone com interface customizada para visualizar transcrições separadas por speaker.

**Como usar:**
```bash
# Opção 1: Abrir diretamente no navegador
open examples/custom-diarization-client.html

# Opção 2: Servir via HTTP
npx http-server examples/
```

**Funcionalidades:**
- 📊 Cards separados para cada speaker
- 🎨 Cores distintas por pessoa
- 📈 Estatísticas em tempo real
- 💾 Exportação de dados em JSON
- 📱 Interface responsiva

**Screenshot conceitual:**
```
┌─────────────────────────────────────┐
│  🎤 Exemplo de Diarização           │
│  [Iniciar] [Parar]                  │
│  Total: 12 | Speakers: 3 | Conf: 94%│
└─────────────────────────────────────┘

┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ Speaker 0    │ │ Speaker 1    │ │ Speaker 2    │
│ 🔵          │ │ 🟠          │ │ 🟣          │
│ Falas: 5     │ │ Falas: 4     │ │ Falas: 3     │
│ Conf: 95%    │ │ Conf: 92%    │ │ Conf: 94%    │
│              │ │              │ │              │
│ • Olá!       │ │ • Oi!        │ │ • Tudo bem?  │
│ • Como vai?  │ │ • Bem e você?│ │ • Ótimo!     │
└──────────────┘ └──────────────┘ └──────────────┘
```

---

## 🚀 Começando

### Pré-requisitos

1. **Servidor rodando:**
   ```bash
   cd ..
   npm run start:dev
   ```

2. **Socket.IO Client (para exemplos Node.js):**
   ```bash
   npm install socket.io-client
   ```

### Executar exemplos

**Teste rápido:**
```bash
# Validar que tudo está funcionando
node test-diarization.js
```

**Processamento de dados:**
```bash
# Ver estatísticas em tempo real
node diarization-example.js
```

**Interface visual:**
```bash
# Abrir no navegador
open custom-diarization-client.html
```

---

## 📝 Casos de Uso

### 1. Validação de Instalação
Use `test-diarization.js` para verificar se tudo está configurado corretamente:
```bash
node examples/test-diarization.js
```

### 2. Análise de Reuniões
Use `diarization-example.js` para processar e analisar transcrições:
```javascript
// Modificar para salvar em arquivo
const fs = require('fs');
socket.on('transcription-stopped', () => {
  const data = { speakers, totalTranscripts };
  fs.writeFileSync('meeting.json', JSON.stringify(data, null, 2));
});
```

### 3. Interface Customizada
Use `custom-diarization-client.html` como base para criar sua própria UI:
```html
<!-- Adicionar funcionalidades personalizadas -->
<button onclick="exportTranscriptions()">Exportar PDF</button>
```

---

## 🔧 Personalização

### Modificar cores dos speakers

Edite as cores em `custom-diarization-client.html`:

```javascript
const colors = {
  0: '#2196F3',  // Azul
  1: '#FF9800',  // Laranja
  2: '#9C27B0',  // Roxo
  // Adicione mais cores conforme necessário
};
```

### Adicionar processamento customizado

Em `diarization-example.js`:

```javascript
socket.on('transcription', (data) => {
  if (data.isFinal && data.speaker !== null) {
    // Seu código customizado aqui
    // Ex: Análise de sentimento
    // Ex: Detecção de palavras-chave
    // Ex: Tradução automática
  }
});
```

### Exportar em diferentes formatos

```javascript
// CSV
function exportToCSV(speakers) {
  let csv = 'Speaker,Timestamp,Transcript,Confidence\n';
  speakers.forEach((data, speaker) => {
    data.transcriptions.forEach(t => {
      csv += `${speaker},${t.timestamp},"${t.transcript}",${t.confidence}\n`;
    });
  });
  return csv;
}

// Markdown
function exportToMarkdown(speakers) {
  let md = '# Transcrição\n\n';
  speakers.forEach((data, speaker) => {
    md += `## Speaker ${speaker}\n\n`;
    data.transcriptions.forEach(t => {
      md += `- **${t.timestamp}**: ${t.transcript}\n`;
    });
    md += '\n';
  });
  return md;
}
```

---

## 🐛 Troubleshooting

### "Cannot connect to server"
```bash
# Verifique se o servidor está rodando
cd ..
npm run start:dev
```

### "socket.io-client not found"
```bash
# Instale as dependências
npm install socket.io-client
```

### Nenhuma transcrição recebida
- Verifique se o microfone está funcionando
- Certifique-se de que deu permissão ao navegador/Node.js
- Verifique se a chave do Deepgram está configurada

### Speaker sempre null
- Isso é normal com apenas uma pessoa falando
- Para testar diarização, tenha 2+ pessoas falando
- Verifique se `diarize: true` no `deepgram.service.ts`

---

## 📚 Recursos Adicionais

- [Documentação Deepgram Diarization](https://developers.deepgram.com/docs/diarization)
- [Socket.IO Client Docs](https://socket.io/docs/v4/client-api/)
- [README Principal](../README.md)

---

## 💡 Contribuindo

Tem um exemplo interessante? Contribua!

1. Crie seu exemplo
2. Adicione documentação
3. Abra um Pull Request

**Ideias de exemplos:**
- [ ] Integração com banco de dados
- [ ] Exportação para PDF
- [ ] Análise de sentimento
- [ ] Tradução em tempo real
- [ ] Geração de atas de reunião
- [ ] Integração com Slack/Discord
- [ ] Dashboard de analytics

---

Desenvolvido com ❤️ para a comunidade
