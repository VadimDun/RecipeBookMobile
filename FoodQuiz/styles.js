import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F7F5F0',
        paddingHorizontal: 24,
        paddingVertical: 24
    },
    content: {
        flex: 1,
        width: '100%',
        maxWidth: 460,
        alignSelf: 'center',
        justifyContent: 'center'
    },
    title: {
        fontSize: 30,
        fontWeight: 'bold',
        textAlign: 'center',
        color: '#302B27'
    },
    subtitle: {
        fontSize: 16,
        color: '#77716B',
        textAlign: 'center',
        marginTop: 12,
        marginBottom: 32,
        lineHeight: 24
    },
    infoCard: {
        backgroundColor: '#FFFFFF',
        padding: 20,
        borderRadius: 16,
        marginBottom: 24
    },
    infoTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#302B27',
        marginBottom: 14
    },
    infoText: {
        fontSize: 15,
        color: '#625D57',
        lineHeight: 24,
        marginBottom: 6
    },
    startButton: {
        backgroundColor: '#258400',
        padding: 17,
        borderRadius: 14,
        alignItems: 'center'
    },
    startButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold'
    },
    gameHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 32
    },
    backButton: {
        color: '#258400',
        fontSize: 16,
        fontWeight: '600'
    },
    roundText: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#77716B'
    },
    questionTitle: {
        fontSize: 30,
        fontWeight: 'bold',
        textAlign: 'center',
        color: '#302B27'
    },
    questionSubtitle: {
        fontSize: 16,
        color: '#77716B',
        textAlign: 'center',
        marginTop: 10,
        marginBottom: 20
    },
    dishImage: {
        height: 150,
        backgroundColor: '#d7efe5',
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24
    },
    options: {
        marginBottom: 18
    },
    option: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#FFFFFF',
        marginBottom: 10,
        alignItems: 'center'
    },
    selectedOption: {
        borderColor: '#258400',
        backgroundColor: '#d7efe5'
    },
    correctOption: {
        borderColor: '#43e38e',
        backgroundColor: '#E5F5EB'
    },
    wrongOption: {
        borderColor: '#D9534F',
        backgroundColor: '#FCE9E8'
    },
    optionText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#302B27'
    },
    resultText: {
        fontSize: 15,
        textAlign: 'center',
        color: '#302B27',
        marginBottom: 18
    },
    answerButton: {
        backgroundColor: '#258400',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center'
    },
    disabledButton: {
        backgroundColor: '#C9BFB7'
    },
    answerButtonText: {
        color: '#FFFFFF',
        fontSize: 17,
        fontWeight: 'bold'
    },
    scrollContent: {
        flexGrow: 1
    },
    dishPhoto: {
        width: '100%',
        height: '100%',
        borderRadius: 18
    },
    errorText: {
        color: '#D9534F',
        fontSize: 14,
        textAlign: 'center',
        marginTop: 14,
        lineHeight: 21
    },
    resultEmoji: {
        fontSize: 80,
        textAlign: 'center',
        marginBottom: 20
    },
    resultTitle: {
        fontSize: 27,
        fontWeight: 'bold',
        textAlign: 'center',
        color: '#302B27',
        marginBottom: 20
    },
    resultScore: {
        fontSize: 52,
        fontWeight: 'bold',
        textAlign: 'center',
        color: '#258400'
    },
    resultLabel: {
        fontSize: 16,
        color: '#77716B',
        textAlign: 'center',
        marginBottom: 24
    },
    resultCard: {
        backgroundColor: '#FFFFFF',
        padding: 20,
        borderRadius: 16,
        alignItems: 'center',
        marginBottom: 24
    },
    resultMessage: {
        fontSize: 17,
        color: '#302B27',
        fontWeight: '600',
        textAlign: 'center',
        marginBottom: 12
    },
    homeButton: {
        alignItems: 'center',
        padding: 16
    },
    contentStatus: {
        fontSize: 13,
        color: '#77716B',
        textAlign: 'center',
        marginTop: 14,
        lineHeight: 20
    }
});
