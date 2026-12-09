import React, { useState } from 'react';
import { StatusBar, Text, View, Pressable, Image, ActivityIndicator, ScrollView } from 'react-native';
import { styles } from './styles';
import { getGameQuestions } from './services/mealApi';

function getResult(score) {
  if (score <= 3) {
    return {
      title: 'Испытание не пройдено',
      message: 'Попробуй ещё раз!'
    };
  }

  if (score <= 7) {
    return {
      title: 'Звание «Ученик!',
      message: 'Ты хорошо разбираешься в кулинарии!'
    };
  }

  return {
    title: 'Звание «Мастер-повар»!',
    message: 'Отличный результат!'
  };
}

export default function App() {
  const [screen, setScreen] = useState('home');
  const [questions, setQuestions] = useState([]);

  const [gameState, setGameState] = useState({
    currentRound: 0,
    score: 0,
    selectedAnswer: null,
    isAnswered: false,
    isLoading: false,
    error: null
  });

  const currentQuestion = questions[gameState.currentRound];
  const result = getResult(gameState.score);

  async function startGame() {
    setScreen('home');
    setGameState(prev => ({
      ...prev,
      isLoading: true,
      error: null
    }));

    try {
      const newQuestions = await getGameQuestions();

      setQuestions(newQuestions);
      setGameState({
        currentRound: 0,
        score: 0,
        selectedAnswer: null,
        isAnswered: false,
        isLoading: false,
        error: null
      });

      setScreen('game');
    } catch (error) {
      setGameState(prev => ({
        ...prev,
        isLoading: false,
        error: error.message
      }));
    }
  }

  function checkAnswer() {
    if (gameState.selectedAnswer === null || gameState.isAnswered) {
      return;
    }

    setGameState(prev => ({
      ...prev,
      score: prev.score + (
        prev.selectedAnswer === currentQuestion.correctAnswer ? 1 : 0
      ),
      isAnswered: true
    }));
  }

  function nextRound() {
    if (gameState.currentRound === 9) {
      setScreen('result');
      return;
    }

    setGameState(prev => ({
      ...prev,
      currentRound: prev.currentRound + 1,
      selectedAnswer: null,
      isAnswered: false
    }));
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F7F5F0" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {screen === 'home' && (
          <View style={styles.content}>
            <Text style={styles.title}>Угадай ингредиент</Text>

            <Text style={styles.subtitle}>
              Проверь, насколько хорошо ты знаешь состав популярных блюд!
            </Text>

            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>Как играть?</Text>
              <Text style={styles.infoText}>• Всего 10 раундов.</Text>
              <Text style={styles.infoText}>• В каждом раунде показывается случайное блюдо.</Text>
              <Text style={styles.infoText}>• Нужно найти ингредиент, которого нет в составе.</Text>
              <Text style={styles.infoText}>• За каждый правильный ответ начисляется 1 балл.</Text>
            </View>

            <Pressable
              style={styles.startButton}
              onPress={startGame}
              disabled={gameState.isLoading}
            >
              {gameState.isLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.startButtonText}>Начать игру</Text>
              )}
            </Pressable>

            {gameState.error && (
              <Text style={styles.errorText}>{gameState.error}</Text>
            )}
          </View>
        )}

        {screen === 'game' && currentQuestion && (
          <View style={styles.content}>
            <View style={styles.gameHeader}>
              <Pressable onPress={() => setScreen('home')}>
                <Text style={styles.backButton}>← Назад</Text>
              </Pressable>

              <Text style={styles.roundText}>
                Раунд {gameState.currentRound + 1} / 10
              </Text>
            </View>

            <Text style={styles.questionTitle}>{currentQuestion.name}</Text>

            <Text style={styles.questionSubtitle}>
              Какого ингредиента нет в составе блюда?
            </Text>

            <View style={styles.dishImage}>
              <Image
                source={{ uri: currentQuestion.image }}
                style={styles.dishPhoto}
                resizeMode="cover"
              />
            </View>

            <View style={styles.options}>
              {currentQuestion.options.map(option => {
                const isSelected = gameState.selectedAnswer === option;
                const isCorrect = option === currentQuestion.correctAnswer;

                return (
                  <Pressable
                    key={option}
                    style={[
                      styles.option,
                      isSelected && styles.selectedOption,
                      gameState.isAnswered && isCorrect && styles.correctOption,
                      gameState.isAnswered && isSelected && !isCorrect && styles.wrongOption
                    ]}
                    onPress={() => !gameState.isAnswered && setGameState(prev => ({
                      ...prev,
                      selectedAnswer: option
                    }))}
                    disabled={gameState.isAnswered}
                  >
                    <Text style={styles.optionText}>{option}</Text>
                  </Pressable>
                );
              })}
            </View>

            {gameState.isAnswered && (
              <Text style={styles.resultText}>
                {gameState.selectedAnswer === currentQuestion.correctAnswer
                  ? `Правильно! ${currentQuestion.explanation}`
                  : `Неправильно! ${currentQuestion.explanation}`}
              </Text>
            )}

            {!gameState.isAnswered ? (
              <Pressable
                style={[
                  styles.answerButton,
                  gameState.selectedAnswer === null && styles.disabledButton
                ]}
                onPress={checkAnswer}
                disabled={gameState.selectedAnswer === null}
              >
                <Text style={styles.answerButtonText}>Ответить</Text>
              </Pressable>
            ) : (
              <Pressable style={styles.answerButton} onPress={nextRound}>
                <Text style={styles.answerButtonText}>
                  {gameState.currentRound === 9
                    ? 'Посмотреть результат'
                    : 'Следующий вопрос'}
                </Text>
              </Pressable>
            )}
          </View>
        )}

        {screen === 'result' && (
          <View style={styles.content}>
            <Text style={styles.resultTitle}>{result.title}</Text>

            <Text style={styles.resultScore}>
              {gameState.score} / 10
            </Text>

            <Text style={styles.resultLabel}>Правильных ответов</Text>

            <View style={styles.resultCard}>
              <Text style={styles.resultMessage}>{result.message}</Text>
              <Text style={styles.infoText}>
                Ошибок: {10 - gameState.score}
              </Text>
            </View>

            <Pressable style={styles.startButton} onPress={startGame}>
              <Text style={styles.startButtonText}>Играть снова</Text>
            </Pressable>

            <Pressable style={styles.homeButton} onPress={() => setScreen('home')}>
              <Text style={styles.backButton}>На главную</Text>
            </Pressable>
          </View>
        )}

      </ScrollView>
    </View>
  );
}
