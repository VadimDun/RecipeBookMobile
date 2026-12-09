import React, { useState } from 'react';
import { StatusBar, Text, View, Pressable } from 'react-native';
import { styles } from './styles';

export default function App() {
  const [screen, setScreen] = useState('home');
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);

  const options = ['Свёкла', 'Картофель', 'Капуста', 'Банан'];
  const correctAnswer = 'Банан';

  function startGame() {
    setSelectedAnswer(null);
    setIsAnswered(false);
    setScreen('game');
  }

  function checkAnswer() {
    if (selectedAnswer) {
      setIsAnswered(true);
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F7F5F0" />

      {screen === 'home' ? (
        <View style={styles.content}>
          <Text style={styles.title}>Угадай ингредиент</Text>
          <Text style={styles.subtitle}>
            Проверь, насколько хорошо ты знаешь состав популярных блюд!
          </Text>

          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>Как играть?</Text>
            <Text style={styles.infoText}>
              • Всего 10 раундов.
            </Text>
            <Text style={styles.infoText}>
              • В каждом раунде показывается случайное блюдо.
            </Text>
            <Text style={styles.infoText}>
              • Нужно найти ингредиент, которого нет в составе.
            </Text>
            <Text style={styles.infoText}>
              • За каждый правильный ответ начисляется 1 балл.
            </Text>
          </View>

          <Pressable style={styles.startButton} onPress={startGame}>
            <Text style={styles.startButtonText}>Начать игру</Text>
          </Pressable>

        </View>
      ) : (
        <View style={styles.content}>
          <View style={styles.gameHeader}>
            <Pressable onPress={() => setScreen('home')}>
              <Text style={styles.backButton}>← Назад</Text>
            </Pressable>
            <Text style={styles.roundText}>Раунд 1 / 10</Text>
          </View>

          <Text style={styles.questionTitle}>Борщ</Text>
          <Text style={styles.questionSubtitle}>
            Какого ингредиента нет в составе блюда?
          </Text>

          <View style={styles.dishImage}>
          </View>

          <View style={styles.options}>
            {options.map((option) => {
              const isSelected = selectedAnswer === option;
              const isCorrect = option === correctAnswer;
              const showCorrect = isAnswered && isCorrect;
              const showWrong = isAnswered && isSelected && !isCorrect;

              return (
                <Pressable
                  key={option}
                  style={[
                    styles.option,
                    isSelected && styles.selectedOption,
                    showCorrect && styles.correctOption,
                    showWrong && styles.wrongOption
                  ]}
                  onPress={() => !isAnswered && setSelectedAnswer(option)}
                  disabled={isAnswered}
                >
                  <Text style={styles.optionText}>{option}</Text>
                </Pressable>
              );
            })}
          </View>

          {isAnswered && (
            <Text style={styles.resultText}>
              {selectedAnswer === correctAnswer
                ? 'Правильно! Банан не входит в состав борща.'
                : `Неправильно! Правильный ответ: ${correctAnswer}.`}
            </Text>
          )}

          {!isAnswered ? (
            <Pressable
              style={[styles.answerButton, !selectedAnswer && styles.disabledButton]}
              onPress={checkAnswer}
              disabled={!selectedAnswer}
            >
              <Text style={styles.answerButtonText}>Ответить</Text>
            </Pressable>
          ) : (
            <Pressable style={styles.answerButton} onPress={() => setScreen('home')}>
              <Text style={styles.answerButtonText}>На главную</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

