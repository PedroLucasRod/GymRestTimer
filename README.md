
# GymRestTimer

Mobile app built with **Expo + React Native** to control rest time between sets at the gym. It lets you configure rest duration, language, and sound/vibration preferences, sending local notifications even when the app is in the background (on installed Android builds).

## Features

- Set rest time with a minute/second picker.
- Local notifications with sound at the end of the rest period (production APK).
- Language options:
  - English (EN)
  - Portuguese (PT)
  - Spanish (ES)
- Settings screen with:
  - Language selection
  - Enable/disable sound
  - Enable/disable vibration
- Gym-focused UI:
  - Single button to start the timer
  - Arrows to quickly adjust time (+/– 30 seconds)
  - Dark theme optimized for indoor environments.

## Usage flow

1. Open the app at the gym.
2. Set your desired rest time (for example, 60 seconds).
3. Tap **Start now** to activate the timer.
4. Perform your set as usual.
5. When the rest period ends:
   - A notification with sound will be shown (if enabled), even while using another app.
   - Tapping the notification brings GymRestTimer to the foreground.
6. When you return to the app, the timer is ready for the next rest.

> Note: on some Android devices it is recommended to disable aggressive battery optimizations for this app to ensure notifications are fired in the background.

## Tech stack

- **React Native** with **Expo**
- **TypeScript**
- **expo-notifications** for local notifications
- **expo-router** for routing structure

## Requirements

- Node.js installed
- Expo account
- `npm` or `yarn` for dependency management

## Running in development


git clone [https://github.com/PedroLucasRod/GymRestTimer.git](https://github.com/YOUR_USERNAME/GymRestTimer.git)
cd GymRestTimer

# install dependencies

npm install

# or

yarn

# start development server

npx expo start


You can open the app:

- Using the Expo Go app (for basic testing).
- Using a Development Build generated with EAS, for behavior closer to the real APK.

## Android build (APK)

This project uses **EAS Build** to generate installable APKs.

### Important configuration

In `app.json`:

- `android.package` set (for example, `"com.pedrolucasrod.GymRestTimer"`).
- Relevant Android permissions:
  "android": {
  "package": "com.pedrolucasrod.GymRestTimer",
  "permissions": [
  "android.permission.SCHEDULE_EXACT_ALARM",
  "VIBRATE"
  ]
  }
- Notifications plugin:

  "plugins": [
  "expo-router",
  [
  "expo-splash-screen",
  {
  "image": "./assets/images/splash-icon.png",
  "imageWidth": 200,
  "resizeMode": "contain",
  "backgroundColor": "#ffffff",
  "dark": {
  "backgroundColor": "#000000"
  }
  }
  ],
  "expo-notifications"
  ]


In `eas.json`, a `production` profile with `buildType: "apk"` is used to generate the APK.

### Building the APK

eas build --platform android --profile production


After the build completes:

1. Download the APK from the Expo build page.
2. Install the APK on an Android device.
3. Make sure that:
   - App notifications are enabled in system settings.
   - The app is not under very aggressive battery optimization.

## Main code structure

- `app/(tabs)/index.tsx`

  - Main timer component.
  - Core state:
    - `restTime`, `timeLeft`, `isResting`, `startTime`
    - `language` (EN/PT/ES)
    - `soundEnabled`, `vibrationEnabled`
  - Uses `expo-notifications` to schedule notifications with `TIME_INTERVAL` triggers.
  - Uses `AppState` to react when the app returns to the foreground.
- `app.json`

  - App configuration, icons, Android permissions, plugins and metadata.

## Known limitations

- The app does not run code automatically on every screen unlock; the timer logic depends on when the user returns to the app and starts/resumes the rest.
- Background notification behavior can vary depending on:
  - Android version
  - Device manufacturer / ROM (Samsung, Xiaomi, etc.)
  - Battery saving settings and “Do Not Disturb” mode.

## Future ideas

- History of sets and workout sessions.
- Stats of total training vs. rest time.
- Cloud backup and sync for settings.
- Custom themes and more UI customization options.

# GymRestTimer

Aplicativo mobile desenvolvido com **Expo + React Native** para controlar o tempo de descanso entre séries na academia. Ele permite configurar o tempo de descanso, idioma e preferências de som/vibração, enviando notificações locais mesmo com o app em segundo plano (em builds instalados no Android).

## Funcionalidades

- Definição de tempo de descanso com seletor de minutos e segundos.
- Notificações locais com som ao fim do descanso em APK de produção.
- Opções de idioma:
  - Inglês (EN)
  - Português (PT)
  - Espanhol (ES)
- Tela de configurações (Settings) com:
  - Seleção de idioma
  - Ativar/desativar som
  - Ativar/desativar vibração
- Interface focada em uso na academia:
  - Botão único para iniciar o timer
  - Setas para ajustar rapidamente o tempo (+/– 30 segundos)
  - Tema escuro voltado para ambientes internos.

## Fluxo de uso

1. Abrir o app na academia.
2. Ajustar o tempo de descanso desejado (por exemplo, 60 segundos).
3. Apertar **Start now** para ativar o timer.
4. Fazer a série normalmente.
5. Quando o descanso terminar:
   - Uma notificação será exibida com som (se habilitado), mesmo que outro app esteja em uso.
   - Ao tocar na notificação, o GymRestTimer é aberto.
6. Ao voltar para o app, o timer é preparado para o próximo descanso.

> Observação: em alguns aparelhos Android, é recomendado desativar otimizações agressivas de bateria para o app, para garantir que notificações sejam disparadas em segundo plano.

## Tecnologias utilizadas

- **React Native** com **Expo**
- **TypeScript**
- **expo-notifications** para notificações locais
- **expo-router** para estrutura de rotas

## Pré-requisitos

- Node.js instalado
- Conta no Expo
- `npm` ou `yarn` para gerenciar dependências

## Como rodar em desenvolvimento


git clone [https://github.com/PedroLucasRod/GymRestTimer.git](https://github.com/SEU_USUARIO/GymRestTimer.git)
cd GymRestTimer

# Instalar dependências

npm install

ou

yarn

# Iniciar servidor de desenvolvimento

npx expo start


Você pode abrir o app:

- Usando o aplicativo Expo Go (para testes básicos).
- Usando um Development Build gerado com EAS, para testes mais próximos do comportamento real do APK.

## Build para Android (APK)

O projeto usa **EAS Build** para gerar APKs instaláveis.

### Configuração importante

No `app.json`:

- `android.package` configurado (por exemplo, `"com.pedrolucasrod.GymRestTimer"`).
- Permissões Android relevantes:
  "android": {
  "package": "com.pedrolucasrod.GymRestTimer",
  "permissions": [
  "android.permission.SCHEDULE_EXACT_ALARM",
  "VIBRATE"
  ]
  }
- Plugin de notificações:

  "plugins": [
  "expo-router",
  ["expo-splash-screen", { "image": "./assets/images/splash-icon.png", "imageWidth": 200, "resizeMode": "contain", "backgroundColor": "#ffffff", "dark": { "backgroundColor": "#000000" } }],
  "expo-notifications"
  ]


No `eas.json`, é utilizado um perfil `production` com `buildType: "apk"` para gerar o APK.

### Gerar o APK

eas build --platform android --profile production


Após a conclusão da build:

1. Baixar o APK na página do Expo.
2. Instalar o APK no dispositivo Android.
3. Garantir que:
   - As notificações do app estão ativadas nas configurações do sistema.
   - O app não está sob otimização de bateria muito agressiva.

## Estrutura principal do código

- `app/(tabs)/index.tsx`

  - Componente principal do timer.
  - Estados principais:
    - `restTime`, `timeLeft`, `isResting`, `startTime`
    - `language` (EN/PT/ES)
    - `soundEnabled`, `vibrationEnabled`
  - Uso de `expo-notifications` para agendar notificações com trigger do tipo `TIME_INTERVAL`.
  - Uso de `AppState` para reagir ao retorno do app para foreground.
- `app.json`

  - Configuração do app, ícones, permissões Android, plugins e metadados.

## Limitações conhecidas

- O app não executa código automaticamente em todo desbloqueio de tela; o timer depende do momento em que o usuário volta ao app e inicia/retoma o descanso.
- O comportamento de notificações em segundo plano pode variar conforme:
  - Versão do Android
  - Fabricante / ROM (Samsung, Xiaomi etc.)
  - Configurações de economia de bateria e “Não perturbe”.

## Ideias futuras

- Histórico de séries e sessões de treino.
- Estatísticas de tempo total de treino x descanso.
- Backup e sincronização de configurações na nuvem.
- Temas customizáveis e mais opções de personalização visual.
