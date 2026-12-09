const API_URL = 'https://www.themealdb.com/api/json/v1/1';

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

function translateIngredient(ingredient, translations) {
    const key = normalizeIngredient(ingredient);
    return translations[key] || ingredient;
}

function ingredientsMatch(first, second) {
    const a = normalizeIngredient(first);
    const b = normalizeIngredient(second);

    return a === b || a.includes(b) || b.includes(a);
}

async function getIngredientsList() {
    if (!ingredientsRequest) {
        ingredientsRequest = fetchData(`${API_URL}/list.php?i=list`)
            .then(data => {
                if (!data.meals) {
                    throw new Error('Не удалось получить список ингредиентов.');
                }

                return data.meals.map(item => item.strIngredient.trim());
            })
            .catch(error => {
                ingredientsRequest = null;
                throw error;
            });
    }

    return ingredientsRequest;
}

function createQuestion(meal, ingredientsList, translations, config) {
    const mealIngredients = getMealIngredients(meal);

    const realOptions = shuffleArray(mealIngredients)
        .map(ingredient => translateIngredient(ingredient, translations))
        .filter((ingredient, index, array) =>
            array.findIndex(item =>
                normalizeIngredient(item) === normalizeIngredient(ingredient)
            ) === index
        )
        .slice(0, config.realIngredientsPerQuestion);

    if (realOptions.length !== config.realIngredientsPerQuestion) {
        return null;
    }

    const missingIngredients = ingredientsList
        .filter(ingredient => !mealIngredients.some(item =>
            ingredientsMatch(item, ingredient)
        ))
        .map(ingredient => translateIngredient(ingredient, translations))
        .filter(ingredient => !realOptions.some(item =>
            normalizeIngredient(item) === normalizeIngredient(ingredient)
        ))
        .filter((ingredient, index, array) =>
            array.findIndex(item =>
                normalizeIngredient(item) === normalizeIngredient(ingredient)
            ) === index
        );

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
        correctAnswer,
        explanation: `Ингредиент «${correctAnswer}» не указан в составе этого блюда.`
    };
}

export async function getGameQuestions(config, translations) {
    const ingredientsList = await getIngredientsList();

    const questions = [];
    const usedIds = new Set();
    const usedNames = new Set();

    let attempts = 0;

    while (questions.length < config.questionsPerGame &&
        attempts < config.maxMealRequests) {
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

        if (getMealIngredients(meal).length < config.realIngredientsPerQuestion) {
            continue;
        }

        const question = createQuestion(meal, ingredientsList, translations, config);

        if (!question) {
            continue;
        }

        usedIds.add(meal.idMeal);
        usedNames.add(normalizedName);
        questions.push(question);
    }

    if (questions.length < config.questionsPerGame) {
        throw new Error(
            `Получено только ${questions.length} из ${config.questionsPerGame} блюд. Попробуй ещё раз.`
        );
    }

    return questions;
}
