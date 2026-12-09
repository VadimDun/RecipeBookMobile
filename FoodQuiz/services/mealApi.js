
const API_URL = 'https://www.themealdb.com/api/json/v1/1';

const QUESTIONS_COUNT = 10;
const MAX_REQUESTS = 40;

let ingredientsRequest = null;

async function fetchData(url) {
    let response;

    try {
        response = await fetch(url);
    } catch (error) {
        throw new Error('Не удалось подключиться к TheMealDB. Проверь интернет.');
    }

    if (!response.ok) {
        throw new Error(`Ошибка API: ${response.status}`);
    }

    return response.json();
}

function normalizeIngredient(ingredient) {
    return ingredient.trim().toLowerCase().replace(/\s+/g, ' ');
}

function shuffleArray(array) {
    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const randomIndex = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[i]];
    }

    return shuffled;
}

function getMealIngredients(meal) {
    const ingredients = [];

    for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`]?.trim();

        if (ingredient && !ingredients.some(item =>
            normalizeIngredient(item) === normalizeIngredient(ingredient)
        )) {
            ingredients.push(ingredient);
        }
    }

    return ingredients;
}

async function getIngredientsList() {
    if (!ingredientsRequest) {
        ingredientsRequest = fetchData(`${API_URL}/list.php?i=list`)
            .then(data => {
                const ingredients = data.meals.map(item => item.strIngredient.trim());

                if (ingredients.length === 0) {
                    throw new Error('Не удалось получить список ингредиентов.');
                }

                return ingredients;
            })
            .catch(error => {
                ingredientsRequest = null;
                throw error;
            });
    }

    return ingredientsRequest;
}

function createQuestion(meal, ingredientsList) {
    const mealIngredients = getMealIngredients(meal);
    const realOptions = shuffleArray(mealIngredients).slice(0, 3);

    const missingIngredients = ingredientsList.filter(ingredient => {
        const normalized = normalizeIngredient(ingredient);

        return !mealIngredients.some(item => {
            const mealIngredient = normalizeIngredient(item);

            return mealIngredient === normalized ||
                mealIngredient.includes(normalized) ||
                normalized.includes(mealIngredient);
        });
    });

    if (missingIngredients.length === 0) {
        return null;
    }

    const correctAnswer = missingIngredients[
        Math.floor(Math.random() * missingIngredients.length)
    ];

    return {
        id: meal.idMeal,
        name: meal.strMeal,
        image: meal.strMealThumb,
        options: shuffleArray([...realOptions, correctAnswer]),
        correctAnswer: correctAnswer,
        explanation: `${correctAnswer} не указан в списке ингредиентов этого блюда.`
    };
}

export async function getGameQuestions() {
    const ingredientsList = await getIngredientsList();

    const questions = [];
    const usedIds = new Set();
    const usedNames = new Set();

    let attempts = 0;

    while (questions.length < QUESTIONS_COUNT && attempts < MAX_REQUESTS) {
        attempts++;

        const data = await fetchData(`${API_URL}/random.php`);
        const meal = data.meals?.[0];

        if (!meal || !meal.idMeal || !meal.strMeal || !meal.strMealThumb) {
            continue;
        }

        const normalizedName = normalizeIngredient(meal.strMeal);

        if (usedIds.has(meal.idMeal) || usedNames.has(normalizedName)) {
            continue;
        }

        const mealIngredients = getMealIngredients(meal);

        if (mealIngredients.length < 3) {
            continue;
        }

        const question = createQuestion(meal, ingredientsList);

        if (!question) {
            continue;
        }

        usedIds.add(meal.idMeal);
        usedNames.add(normalizedName);
        questions.push(question);
    }

    if (questions.length < QUESTIONS_COUNT) {
        throw new Error(
            `Получено только ${questions.length} из ${QUESTIONS_COUNT} блюд. Попробуй ещё раз.`
        );
    }

    return questions;
}
