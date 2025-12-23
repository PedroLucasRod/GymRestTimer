import * as Notifications from 'expo-notifications';
import React, { useEffect, useRef, useState } from 'react';
import { AppState, Modal, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, Vibration, View } from 'react-native';

// @ts-ignore
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

type Language = 'en' | 'pt' | 'es';

const STRINGS: Record<Language, any> = {
  en: {
    appTitle: 'Gym Rest Timer',
    resting: 'Resting...',
    unlockToStart: 'Unlock your phone to start',
    tapToEdit: 'Tap to edit',
    startNow: 'Start now',
    stop: 'Stop',
    settings: 'Settings',
    language: 'Language',
    sound: 'Sound',
    vibration: 'Vibration',
    close: 'Close',
    restTimeTitle: 'Set rest time',
    selectedTime: 'Selected time:',
    minutes: 'Minutes',
    seconds: 'Seconds',
    cancel: 'Cancel',
    confirm: 'Confirm',
    notifDoneTitle: 'Rest finished!',
    notifDoneBody: 'Time to lift again!',
    notifEndTitle: 'Done!',
    notifEndBody: 'Rest time is over!',
    minTimeAlert: 'Choose at least 1 second!',
  },
  pt: {
    appTitle: 'Gym Rest Timer',
    resting: 'Descansando...',
    unlockToStart: 'Desbloqueie o celular para iniciar',
    tapToEdit: 'Toque para editar',
    startNow: 'Iniciar agora',
    stop: 'Parar',
    settings: 'Configurações',
    language: 'Idioma',
    sound: 'Som',
    vibration: 'Vibração',
    close: 'Fechar',
    restTimeTitle: 'Defina o tempo de descanso',
    selectedTime: 'Tempo selecionado:',
    minutes: 'Minutos',
    seconds: 'Segundos',
    cancel: 'Cancelar',
    confirm: 'Confirmar',
    notifDoneTitle: 'Descanso terminado!',
    notifDoneBody: 'Hora de voltar pro treino! 💪',
    notifEndTitle: 'Acabou!',
    notifEndBody: 'Tempo de descanso finalizado!',
    minTimeAlert: 'Escolha pelo menos 1 segundo!',
  },
  es: {
    appTitle: 'Gym Rest Timer',
    resting: 'Descansando...',
    unlockToStart: 'Desbloquea el teléfono para empezar',
    tapToEdit: 'Toca para editar',
    startNow: 'Empezar ahora',
    stop: 'Parar',
    settings: 'Ajustes',
    language: 'Idioma',
    sound: 'Sonido',
    vibration: 'Vibración',
    close: 'Cerrar',
    restTimeTitle: 'Define el tiempo de descanso',
    selectedTime: 'Tiempo seleccionado:',
    minutes: 'Minutos',
    seconds: 'Segundos',
    cancel: 'Cancelar',
    confirm: 'Confirmar',
    notifDoneTitle: '¡Descanso terminado!',
    notifDoneBody: '¡Hora de entrenar otra vez!',
    notifEndTitle: 'Listo!',
    notifEndBody: '¡Tiempo de descanso finalizado!',
    minTimeAlert: '¡Elige al menos 1 segundo!',
  },
};

export default function Index() {
  const [restTime, setRestTime] = useState(60);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isResting, setIsResting] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [selectedMinutes, setSelectedMinutes] = useState(1);
  const [selectedSeconds, setSelectedSeconds] = useState(0);
  const [language, setLanguage] = useState<Language>('en');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [showSettings, setShowSettings] = useState(false);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const t = STRINGS[language];

  useEffect(() => {
    requestNotificationPermissions();
  }, []);

  const requestNotificationPermissions = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      alert('Allow notifications for the alarm to work!');
    }
  };

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'active' && !isResting) {
        startTimer();
      }
    });

    return () => subscription.remove();
  }, [isResting, restTime]);

  // Timer - PARA quando modal está aberto
  useEffect(() => {
    // Se modal aberto, não roda o timer
    if (showTimePicker || showSettings) {
      return;
    }

    if (isResting && startTime !== null) {
      intervalRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        const remaining = restTime - elapsed;
        
        if (remaining <= 0) {
          finishRest();
        } else {
          setTimeLeft(remaining);
        }
      }, 100);

      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
      };
    }
  }, [isResting, startTime, restTime, showTimePicker, showSettings]); // ← ADICIONADO showTimePicker e showSettings

  const startTimer = () => {
    setStartTime(Date.now());
    setTimeLeft(restTime);
    setIsResting(true);
    scheduleNotification(restTime);
  };

  const scheduleNotification = async (seconds: number) => {
    try {
      // @ts-ignore
      await Notifications.scheduleNotificationAsync({
        content: {
          title: t.notifDoneTitle,   // Rest finished!
          body: t.notifDoneBody,     // Time to lift again!
          sound: soundEnabled ? true : undefined,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds,
          repeats: false,
        },
      });
    } catch (error) {
      console.log('Erro ao agendar notificação:', error);
    }
  };

  const finishRest = async () => {
    if (intervalRef.current) clearInterval(intervalRef.current);

    if (vibrationEnabled) {
      Vibration.vibrate([0, 500, 200, 500, 200, 500]);
    }

    // aqui não agenda mais notificação, só reseta estado
    setIsResting(false);
    setTimeLeft(null);
    setStartTime(null);
  };



  const stopTimer = async () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    await Notifications.cancelAllScheduledNotificationsAsync();
    
    setIsResting(false);
    setTimeLeft(null);
    setStartTime(null);
  };

  const increaseTime = () => {
    if (restTime < 600) {
      setRestTime(restTime + 30);
    }
  };

  const decreaseTime = () => {
    if (restTime > 30) {
      setRestTime(restTime - 30);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins > 0 ? `${mins}:${secs.toString().padStart(2, '0')}` : `${secs}s`;
  };

  const openTimePicker = () => {
    const mins = Math.floor(restTime / 60);
    const secs = restTime % 60;
    setSelectedMinutes(mins);
    setSelectedSeconds(secs);
    setShowTimePicker(true);
  };

  const confirmTime = () => {
    const totalSeconds = (selectedMinutes * 60) + selectedSeconds;
    if (totalSeconds > 0) {
      setRestTime(totalSeconds);
      setShowTimePicker(false);
    } else {
      alert(t.minTimeAlert);
    }
  };

  const TimePickerColumn = ({ values, selected, onSelect, label }: any) => {
    return (
      <View style={styles.pickerColumn}>
        <Text style={styles.pickerLabel}>{label}</Text>
        <ScrollView 
          style={styles.pickerScroll} 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.pickerScrollContent}
        >
          {values.map((value: number) => {
            const isSelected = selected === value;
            return (
              <TouchableOpacity
                key={value}
                style={[
                  styles.pickerItem,
                  isSelected && styles.pickerItemSelected
                ]}
                onPress={() => onSelect(value)}
                activeOpacity={0.7}
              >
                <Text style={[
                  styles.pickerItemText,
                  isSelected && styles.pickerItemTextSelected
                ]}>
                  {label === t.seconds ? value.toString().padStart(2, '0') : value}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    );
  };

  const TimePickerModal = () => {
    const minutes = Array.from({ length: 11 }, (_, i) => i);
    const seconds = Array.from({ length: 60 }, (_, i) => i);

    return (
      <Modal
        visible={showTimePicker}
        transparent
        animationType="none"
        onRequestClose={() => setShowTimePicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{t.restTimeTitle}</Text>
            
            <View style={styles.pickerContainer}>
              <TimePickerColumn
                values={minutes}
                selected={selectedMinutes}
                onSelect={setSelectedMinutes}
                label={t.minutes}
              />

              <Text style={styles.pickerSeparator}>:</Text>

              <TimePickerColumn
                values={seconds}
                selected={selectedSeconds}
                onSelect={setSelectedSeconds}
                label={t.seconds}
              />
            </View>

            <View style={styles.previewTime}>
              <Text style={styles.previewLabel}>{t.selectedTime}</Text>
              <Text style={styles.previewValue}>
                {formatTime((selectedMinutes * 60) + selectedSeconds)}
              </Text>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowTimePicker(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelButtonText}>{t.cancel}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.confirmButton}
                onPress={confirmTime}
                activeOpacity={0.7}
              >
                <Text style={styles.confirmButtonText}>{t.confirm}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  const SettingsModal = () => {
    return (
      <Modal
        visible={showSettings}
        transparent
        animationType="none"
        onRequestClose={() => setShowSettings(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.settingsContent}>
            <Text style={styles.modalTitle}>{t.settings}</Text>

            <View style={styles.settingsRow}>
              <Text style={styles.settingsLabel}>{t.language}</Text>
              <View style={styles.languageButtons}>
                {[
                  { code: 'en', flag: '🇺🇸' },
                  { code: 'pt', flag: '🇧🇷' },
                  { code: 'es', flag: '🇪🇸' },
                ].map(({ code, flag }) => (
                  <TouchableOpacity
                    key={code}
                    style={[
                      styles.langButton,
                      language === (code as Language) && styles.langButtonActive
                    ]}
                    onPress={() => setLanguage(code as Language)}
                    activeOpacity={0.7}
                  >
                    <Text style={[
                      styles.langButtonText,
                      language === (code as Language) && styles.langButtonTextActive
                    ]}>
                      {flag} {code.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.settingsRow}>
              <Text style={styles.settingsLabel}>{t.sound}</Text>
              <Switch
                value={soundEnabled}
                onValueChange={setSoundEnabled}
                thumbColor={soundEnabled ? '#00ff88' : '#ccc'}
              />
            </View>

            <View style={styles.settingsRow}>
              <Text style={styles.settingsLabel}>{t.vibration}</Text>
              <Switch
                value={vibrationEnabled}
                onValueChange={setVibrationEnabled}
                thumbColor={vibrationEnabled ? '#00ff88' : '#ccc'}
              />
            </View>

            <TouchableOpacity
              style={styles.closeSettingsButton}
              onPress={() => setShowSettings(false)}
              activeOpacity={0.8}
            >
              <Text style={styles.closeSettingsText}>{t.close}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>💪 {t.appTitle}</Text>
        <TouchableOpacity
          style={styles.settingsIcon}
          onPress={() => setShowSettings(true)}
          activeOpacity={0.7}
        >
          <Text style={styles.settingsIconText}>⚙️</Text>
        </TouchableOpacity>
      </View>
      
      {isResting ? (
        <>
          <Text style={styles.timer}>{formatTime(timeLeft || 0)}</Text>
          <Text style={styles.subtitle}>{t.resting}</Text>
          <TouchableOpacity style={styles.stopButton} onPress={stopTimer} activeOpacity={0.8}>
            <Text style={styles.stopButtonText}>{t.stop}</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <Text style={styles.subtitle}>{t.unlockToStart}</Text>
          
          <View style={styles.timeControl}>
            <TouchableOpacity style={styles.arrowButton} onPress={decreaseTime} activeOpacity={0.7}>
              <Text style={styles.arrowText}>◀</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.timeDisplay}
              onPress={openTimePicker}
              activeOpacity={0.7}
            >
              <Text style={styles.timeDisplayText}>{formatTime(restTime)}</Text>
              <Text style={styles.timeDisplayHint}>{t.tapToEdit}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.arrowButton} onPress={increaseTime} activeOpacity={0.7}>
              <Text style={styles.arrowText}>▶</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.startButton} onPress={startTimer} activeOpacity={0.8}>
            <Text style={styles.startButtonText}>{t.startNow}</Text>
          </TouchableOpacity>
        </>
      )}

      <TimePickerModal />
      <SettingsModal />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  header: {
    position: 'absolute',
    top: 45,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    color: '#fff',
    fontWeight: 'bold',
  },
  settingsIcon: {
    padding: 8,
  },
  settingsIconText: {
    fontSize: 22,
    color: '#fff',
  },
  timer: {
    fontSize: 96,
    color: '#00ff88',
    fontWeight: 'bold',
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 18,
    color: '#888',
    marginBottom: 30,
    marginTop: 80,
    textAlign: 'center',
  },
  timeControl: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40,
    gap: 20,
  },
  arrowButton: {
    width: 60,
    height: 60,
    backgroundColor: '#333',
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowText: {
    fontSize: 24,
    color: '#00ff88',
  },
  timeDisplay: {
    backgroundColor: '#2a2a2a',
    paddingHorizontal: 30,
    paddingVertical: 20,
    borderRadius: 15,
    alignItems: 'center',
    minWidth: 150,
  },
  timeDisplayText: {
    fontSize: 48,
    color: '#fff',
    fontWeight: 'bold',
  },
  timeDisplayHint: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  startButton: {
    backgroundColor: '#00ff88',
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 25,
  },
  startButtonText: {
    fontSize: 20,
    color: '#000',
    fontWeight: 'bold',
  },
  stopButton: {
    backgroundColor: '#ff4444',
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 25,
  },
  stopButtonText: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#2a2a2a',
    borderRadius: 20,
    padding: 25,
    width: '85%',
    borderWidth: 2,
    borderColor: '#00ff88',
  },
  modalTitle: {
    fontSize: 22,
    color: '#fff',
    fontWeight: 'bold',
    marginBottom: 25,
    textAlign: 'center',
  },
  pickerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  pickerColumn: {
    alignItems: 'center',
  },
  pickerLabel: {
    fontSize: 14,
    color: '#888',
    marginBottom: 10,
  },
  pickerScroll: {
    height: 200,
    width: 80,
  },
  pickerScrollContent: {
    paddingVertical: 10,
  },
  pickerItem: {
    padding: 12,
    alignItems: 'center',
    borderRadius: 8,
    marginVertical: 2,
  },
  pickerItemSelected: {
    backgroundColor: '#00ff88',
  },
  pickerItemText: {
    fontSize: 24,
    color: '#fff',
  },
  pickerItemTextSelected: {
    color: '#000',
    fontWeight: 'bold',
  },
  pickerSeparator: {
    fontSize: 40,
    color: '#00ff88',
    marginHorizontal: 15,
    marginTop: 20,
  },
  previewTime: {
    backgroundColor: '#1a1a1a',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  previewLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 5,
  },
  previewValue: {
    fontSize: 28,
    color: '#00ff88',
    fontWeight: 'bold',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 15,
  },
  cancelButton: {
    flex: 1,
    padding: 15,
    backgroundColor: '#444',
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  confirmButton: {
    flex: 1,
    padding: 15,
    backgroundColor: '#00ff88',
    borderRadius: 10,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  settingsContent: {
    backgroundColor: '#2a2a2a',
    borderRadius: 20,
    padding: 25,
    width: '85%',
    borderWidth: 2,
    borderColor: '#00ff88',
  },
  settingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  settingsLabel: {
    color: '#fff',
    fontSize: 16,
  },
  languageButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  langButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#555',
  },
  langButtonActive: {
    backgroundColor: '#00ff88',
    borderColor: '#00ff88',
  },
  langButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  langButtonTextActive: {
    color: '#000',
  },
  closeSettingsButton: {
    marginTop: 10,
    padding: 12,
    backgroundColor: '#444',
    borderRadius: 10,
    alignItems: 'center',
  },
  closeSettingsText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
