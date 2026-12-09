import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'https://www.themealdb.com/api/json/v1/1';

const MEALS_CACHE_KEY = 'foodquiz_meals_cache';
const INGREDIENTS_CACHE_KEY = 'foodquiz_ingredients_cache';

const CACHE_TIME = 30 * 24 * 60 * 60 * 1000;
const INGREDIENTS_CACHE_TIME = 7 * 24 * 60 * 60 * 1000;

const MAX_CACHED_MEALS = 100;
const NEW_MEALS_PER_GAME = 3;
const MAX_REFRESH_REQUESTS = 6;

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

async function readCache(key) {
    try {
        const savedData = await AsyncStorage.getItem(key);
        return savedData ? JSON.parse(savedData) : null;
    } catch (error) {
        return null;
    }
}

async function saveCache(key, data) {
    try {
        await AsyncStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
    }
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
    const cached = await readCache(INGREDIENTS_CACHE_KEY);

    if (cached &&
        Array.isArray(cached.ingredients) &&
        Date.now() - cached.savedAt < INGREDIENTS_CACHE_TIME) {
        return cached.ingredients;
    }

    try {
        const data = await fetchData(`${API_URL}/list.php?i=list`);

        if (!data.meals) {
            throw new Error('Не удалось получить список ингредиентов.');
        }

        const ingredients = data.meals.map(item => item.strIngredient.trim());

        await saveCache(INGREDIENTS_CACHE_KEY, {
            ingredients,
            savedAt: Date.now()
        });

        return ingredients;
    } catch (error) {
        if (cached && Array.isArray(cached.ingredients)) {
            return cached.ingredients;
        }

        throw error;
    }
}

async function getCachedMeals() {
    const cached = await readCache(MEALS_CACHE_KEY);

    if (!cached || !Array.isArray(cached.meals)) {
        return [];
    }

    return cached.meals.filter(item =>
        item.meal &&
        item.meal.idMeal &&
        item.savedAt &&
        Date.now() - item.savedAt < CACHE_TIME
    );
}

async function saveMealsCache(meals) {
    const validMeals = meals.slice(0, MAX_CACHED_MEALS);

    await saveCache(MEALS_CACHE_KEY, {
        meals: validMeals
    });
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

function buildQuestions(meals, ingredientsList, translations, config) {
    const questions = [];
    const usedIds = new Set();
    const usedNames = new Set();

    for (const meal of shuffleArray(meals)) {
        const normalizedName = normalizeIngredient(meal.strMeal);

        if (usedIds.has(meal.idMeal) || usedNames.has(normalizedName)) {
            continue;
        }

        const question = createQuestion(meal, ingredientsList, translations, config);

        if (question) {
            usedIds.add(meal.idMeal);
            usedNames.add(normalizedName);
            questions.push(question);
        }
    }

    return questions;
}

export async function getGameQuestions(config, translations) {
    const [ingredientsList, cachedMeals] = await Promise.all([
        getIngredientsList(),
        getCachedMeals()
    ]);

    const mealCache = [...cachedMeals];
    const usedIds = new Set(mealCache.map(item => item.meal.idMeal));
    const usedNames = new Set(
        mealCache.map(item => normalizeIngredient(item.meal.strMeal))
    );

    let newMealsCount = 0;
    let attempts = 0;
    let apiError = null;

    const refreshMeals = async () => {
        attempts++;

        try {
            const data = await fetchData(`${API_URL}/random.php`);
            const meal = data.meals?.[0];

            if (!meal || !meal.idMeal || !meal.strMeal || !meal.strMealThumb) {
                return;
            }

            const normalizedName = normalizeIngredient(meal.strMeal);

            if (usedIds.has(meal.idMeal) || usedNames.has(normalizedName)) {
                return;
            }

            if (getMealIngredients(meal).length < config.realIngredientsPerQuestion) {
                return;
            }

            const question = createQuestion(meal, ingredientsList, translations, config);

            if (!question) {
                return;
            }

            usedIds.add(meal.idMeal);
            usedNames.add(normalizedName);

            mealCache.unshift({
                meal,
                savedAt: Date.now()
            });

            newMealsCount++;
        } catch (error) {
            apiError = error;
        }
    };

    let questions = buildQuestions(
        mealCache.map(item => item.meal),
        ingredientsList,
        translations,
        config
    );

    // Пытаемся добавить несколько новых блюд.
    while (
        newMealsCount < Math.min(NEW_MEALS_PER_GAME, config.questionsPerGame) &&
        attempts < MAX_REFRESH_REQUESTS &&
        !apiError
    ) {
        await refreshMeals();

        questions = buildQuestions(
            mealCache.map(item => item.meal),
            ingredientsList,
            translations,
            config
        );
    }

    while (
        questions.length < config.questionsPerGame &&
        attempts < config.maxMealRequests &&
        !apiError
    ) {
        await refreshMeals();

        questions = buildQuestions(
            mealCache.map(item => item.meal),
            ingredientsList,
            translations,
            config
        );
    }

    await saveMealsCache(mealCache);

    if (questions.length < config.questionsPerGame) {
        if (apiError) {
            throw apiError;
        }

        throw new Error(
            `Не удалось получить ${config.questionsPerGame} уникальных блюд. Попробуй ещё раз.`
        );
    }

    return questions.slice(0, config.questionsPerGame);
}
