# 🎤 Deep Live Transcription

Aplicação NestJS para transcrição em tempo real de áudio usando a API do Deepgram. Ideal para reuniões, webinars e eventos que necessitam de transcrição ao vivo.

## ✨ Funcionalidades

- 🎙️ **Transcrição em Tempo Real**: Captura de áudio do microfone com transcrição instantânea
- 👥 **Diarização de Speakers**: Identifica e diferencia automaticamente até 8 pessoas falando
- 🌐 **WebSocket**: Comunicação bidirecional em tempo real entre cliente e servidor
- 🇧🇷 **Suporte Multilíngue**: Configurado para português (pt-BR), facilmente alterável para outros idiomas
- 📊 **Resultados Interim e Finais**: Visualização de transcrições parciais e finais
- 🎯 **Alta Precisão**: Utiliza o modelo Nova-2 da Deepgram para máxima qualidade
- 🎨 **Cores por Speaker**: Cada pessoa identificada recebe uma cor única para fácil diferenciação
- 🖥️ **Interface Web**: Cliente HTML pronto para uso com design moderno e responsivo

## 🏗️ Arquitetura

```
src/
├── transcription/
│   ├── transcription.module.ts      # Módulo de transcrição
│   ├── transcription.gateway.ts     # WebSocket Gateway
│   └── deepgram.service.ts          # Serviço de integração com Deepgram
├── app.module.ts                     # Módulo principal
├── app.controller.ts                 # Controller para servir client
└── main.ts                           # Ponto de entrada da aplicação

public/
└── index.html                        # Cliente web para testes
```

## 🚀 Instalação

### Pré-requisitos

- Node.js 18+
- npm ou yarn
- Chave de API do Deepgram ([obtenha aqui](https://console.deepgram.com/))

### Passos

1. **Clone ou navegue até o diretório do projeto**

```bash
cd deep-live
```

2. **Instale as dependências**

```bash
npm install
```

3. **Configure as variáveis de ambiente**

Copie o arquivo `.env.example` para `.env`:

```bash
cp .env.example .env
```

Edite o arquivo `.env` e adicione sua chave de API do Deepgram:

```env
DEEPGRAM_API_KEY=sua_chave_api_aqui
PORT=3000
WS_PORT=3001
```

## 🎯 Uso

### Iniciar o servidor

**Modo desenvolvimento:**
```bash
npm run start:dev
```

**Modo produção:**
```bash
npm run build
npm run start:prod
```

O servidor estará rodando em `http://localhost:3000`

### Acessar a interface web

Abra seu navegador e acesse:
```
http://localhost:3000
```

### Usar a transcrição

1. Clique em **"Iniciar Gravação"**
2. Permita o acesso ao microfone quando solicitado
3. Comece a falar - a transcrição aparecerá em tempo real
4. Clique em **"Parar Gravação"** quando terminar

## 🔌 API WebSocket

### Eventos do Cliente → Servidor

#### `start-transcription`
Inicia uma nova sessão de transcrição

```javascript
socket.emit('start-transcription', {
  sessionId: 'optional-session-id'
});
```

#### `audio-data`
Envia dados de áudio para transcrição

```javascript
socket.emit('audio-data', audioBuffer);
```

#### `stop-transcription`
Para a sessão de transcrição atual

```javascript
socket.emit('stop-transcription');
```

#### `get-stats`
Obtém estatísticas do servidor

```javascript
socket.emit('get-stats');
```

### Eventos do Servidor → Cliente

#### `connected`
Confirmação de conexão

```javascript
socket.on('connected', (data) => {
  console.log(data.message, data.clientId);
});
```

#### `transcription-started`
Confirmação de início da transcrição

```javascript
socket.on('transcription-started', (data) => {
  console.log(data.message, data.sessionId);
});
```

#### `transcription`
Resultado da transcrição

```javascript
socket.on('transcription', (data) => {
  console.log({
    transcript: data.transcript,
    isFinal: data.isFinal,
    confidence: data.confidence,
    speaker: data.speaker,      // ID do speaker (0, 1, 2, etc.) ou null
    timestamp: data.timestamp,
    words: data.words            // Detalhes palavra por palavra (apenas em finais)
  });
});
```

#### `error`
Notificação de erro

```javascript
socket.on('error', (error) => {
  console.error(error.message, error.error);
});
```

#### `transcription-stopped`
Confirmação de parada da transcrição

```javascript
socket.on('transcription-stopped', (data) => {
  console.log(data.message);
});
```

#### `stats`
Estatísticas do servidor

```javascript
socket.on('stats', (data) => {
  console.log('Active sessions:', data.activeSessions);
});
```

## 🛠️ Configuração do Deepgram

O serviço está configurado com as seguintes opções no `deepgram.service.ts:29-43`:

```typescript
{
  model: 'nova-2',              // Modelo mais recente e preciso
  language: 'pt-BR',             // Português do Brasil
  smart_format: true,            // Formatação inteligente
  punctuate: true,               // Pontuação automática
  interim_results: true,         // Resultados parciais
  utterance_end_ms: 1000,        // Detecção de fim de frase
  vad_events: true,              // Eventos de detecção de voz
  endpointing: 300,              // Milissegundos para finalização
  encoding: 'linear16',          // Formato de áudio PCM 16-bit
  sample_rate: 16000,            // Taxa de amostragem 16kHz
  channels: 1,                   // Mono (1 canal)
  diarize: true,                 // Habilita diarização de speakers
  multichannel: false            // Desabilita processamento multicanal
}
```

### 👥 Diarização de Speakers

A diarização está **habilitada por padrão** e funciona automaticamente:

- **Identificação Automática**: O Deepgram identifica diferentes vozes sem configuração prévia
- **Até 8 Speakers**: Suporta até 8 pessoas falando (Speaker 0-7)
- **Cores Únicas**: Cada speaker recebe uma cor distinta na interface:
  - 🔵 Speaker 0 - Azul
  - 🟠 Speaker 1 - Laranja
  - 🟣 Speaker 2 - Roxo
  - 🔴 Speaker 3 - Rosa
  - 🔷 Speaker 4 - Ciano
  - 🟥 Speaker 5 - Vermelho alaranjado
  - 🟤 Speaker 6 - Marrom
  - ⚫ Speaker 7 - Cinza azulado

**Como funciona:**
- Cada transcrição final inclui um campo `speaker` com o ID do falante
- A interface mostra um badge colorido ao lado de cada transcrição
- Um painel de legenda exibe todos os speakers detectados na sessão

**Para desabilitar a diarização**, edite `deepgram.service.ts:41`:
```typescript
diarize: false,  // Desabilita diarização
```

### Alterar idioma

Para mudar o idioma, edite `src/transcription/deepgram.service.ts:31`:

```typescript
language: 'en-US',  // Inglês
// ou
language: 'es',     // Espanhol
// ou
language: 'fr',     // Francês
```

## 📦 Scripts disponíveis

```bash
npm run start         # Inicia em modo normal
npm run start:dev     # Inicia em modo desenvolvimento (watch)
npm run start:debug   # Inicia em modo debug
npm run build         # Compila o projeto
npm run format        # Formata código com Prettier
npm run lint          # Executa linter
```

## 🔐 Segurança

- ⚠️ **Nunca commite sua chave de API**: O arquivo `.env` está no `.gitignore`
- 🔒 **CORS**: Configure adequadamente em produção (atualmente aceita todas as origens)
- 🛡️ **Rate Limiting**: Considere adicionar rate limiting para produção

## 📝 Personalização

### Modificar configurações de áudio

No arquivo `public/index.html:205-211`, você pode ajustar:

```javascript
const stream = await navigator.mediaDevices.getUserMedia({
  audio: {
    channelCount: 1,           // Canais de áudio
    sampleRate: 16000,         // Taxa de amostragem (16kHz recomendado)
    echoCancellation: true,    // Cancelamento de eco
    noiseSuppression: true,    // Supressão de ruído
  }
});
```

### Adicionar processamento personalizado

Você pode processar as transcrições adicionando lógica no `transcription.gateway.ts:64-70`:

```typescript
connection.on(LiveTranscriptionEvents.Transcript, (data) => {
  // Seu processamento customizado aqui
  // Ex: salvar em banco de dados, análise de sentimento, etc.
});
```

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para:

1. Fazer fork do projeto
2. Criar uma branch para sua feature (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'Adiciona MinhaFeature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abrir um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT.

## 🔗 Links Úteis

- [Documentação Deepgram](https://developers.deepgram.com/)
- [Documentação NestJS](https://docs.nestjs.com/)
- [Socket.IO](https://socket.io/docs/v4/)
- [Console Deepgram](https://console.deepgram.com/)

## 💡 Casos de Uso

- 📞 **Call Centers**: Transcrição de chamadas em tempo real
- 🎓 **Educação**: Legendas ao vivo para aulas e palestras
- 👥 **Reuniões**: Atas automáticas de reuniões
- 🎬 **Streaming**: Legendas ao vivo para lives e webinars
- ♿ **Acessibilidade**: Transcrição para pessoas com deficiência auditiva

## 🐛 Troubleshooting

### Erro: "DEEPGRAM_API_KEY is not configured"
Certifique-se de que o arquivo `.env` existe e contém sua chave de API válida.

### Microfone não funciona
- Verifique se você deu permissão ao navegador para acessar o microfone
- Use HTTPS em produção (alguns navegadores bloqueiam acesso ao microfone em HTTP)

### WebSocket não conecta
- Verifique se a porta 3000 está disponível
- Confirme que não há firewall bloqueando a conexão
- Verifique os logs do servidor para mais detalhes

### Transcrições em branco ou com baixa qualidade
- Certifique-se de que há áudio sendo capturado
- Verifique o nível de ruído ambiente
- Considere usar um microfone de melhor qualidade
- Ajuste as configurações de `echoCancellation` e `noiseSuppression`

### Diarização não está funcionando
- A diarização funciona melhor com áudio de qualidade
- Certifique-se de que `diarize: true` está configurado no `deepgram.service.ts:41`
- Speakers só são identificados em resultados **finais** (não em interim)
- A precisão da diarização depende de:
  - Vozes distintas o suficiente
  - Pouco ruído de fundo
  - Pessoas não falando ao mesmo tempo
  - Qualidade do microfone

### Speakers sendo identificados incorretamente
- Isso pode acontecer quando:
  - Múltiplas pessoas falam ao mesmo tempo
  - Há muito eco ou reverberação
  - O ambiente tem muito ruído
- **Dicas para melhorar:**
  - Use fones de ouvido para reduzir eco
  - Minimize ruído de fundo
  - Fale claramente e de forma alternada
  - Use um microfone de melhor qualidade

## 📚 Exemplos

O projeto inclui exemplos de uso na pasta `examples/`:

### 1. Cliente JavaScript (Node.js)
`examples/diarization-example.js`

Exemplo de como conectar via WebSocket e processar transcrições com estatísticas por speaker:

```bash
# Instalar socket.io-client
npm install socket.io-client

# Executar exemplo
node examples/diarization-example.js
```

**Funcionalidades:**
- Conexão WebSocket
- Rastreamento de speakers
- Estatísticas de confiança por speaker
- Contagem de falas por pessoa

### 2. Cliente HTML Customizado
`examples/custom-diarization-client.html`

Interface web alternativa com visualização separada por speaker:

```bash
# Abrir diretamente no navegador
open examples/custom-diarization-client.html
```

**Funcionalidades:**
- Cards separados para cada speaker
- Estatísticas individuais por speaker
- Visualização em grid
- Cores distintas por pessoa
- Exportação de transcrições em JSON

## 📞 Suporte

Para problemas ou dúvidas:

1. Verifique a seção de Troubleshooting acima
2. Consulte a [documentação do Deepgram](https://developers.deepgram.com/)
3. Abra uma issue no repositório do projeto

---

Desenvolvido com ❤️ usando NestJS e Deepgram
