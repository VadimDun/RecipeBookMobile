import AsyncStorage from '@react-native-async-storage/async-storage';

const CONTENT_URL = 'https://vadimdun.github.io/RecipeBookMobile/content';
const CACHE_KEY = 'foodquiz_content';
const SUPPORTED_SCHEMA_VERSION = 1;

async function fetchJson(url) {
    const response = await fetch(`${url}?_=${Date.now()}`);

    if (!response.ok) {
        throw new Error(`Не удалось загрузить файл. Код: ${response.status}`);
    }

    return response.json();
}

function validateManifest(manifest) {
    if (!manifest || !Number.isInteger(manifest.contentVersion)) {
        throw new Error('Некорректный manifest.json.');
    }

    if (manifest.schemaVersion !== SUPPORTED_SCHEMA_VERSION) {
        throw new Error('Версия структуры данных не поддерживается приложением.');
    }

    if (!manifest.files ||
        typeof manifest.files.gameConfig !== 'string' ||
        typeof manifest.files.ingredientTranslations !== 'string') {
        throw new Error('В manifest.json отсутствуют необходимые файлы.');
    }

    const fileNames = [
        manifest.files.gameConfig,
        manifest.files.ingredientTranslations
    ];

    if (fileNames.some(name => !/^[a-zA-Z0-9._-]+\.json$/.test(name))) {
        throw new Error('Некорректное имя JSON-файла в manifest.json.');
    }
}

function validateContent(manifest, gameConfig, translationsFile) {
    validateManifest(manifest);

    const config = gameConfig;

    if (!config ||
        !Number.isInteger(config.questionsPerGame) ||
        config.questionsPerGame < 1 ||
        !Number.isInteger(config.answersPerQuestion) ||
        !Number.isInteger(config.realIngredientsPerQuestion) ||
        !Number.isInteger(config.maxMealRequests)) {
        throw new Error('Некорректный файл настроек игры.');
    }

    if (config.answersPerQuestion !== config.realIngredientsPerQuestion + 1) {
        throw new Error('Количество вариантов ответа настроено неправильно.');
    }

    if (config.maxMealRequests < config.questionsPerGame) {
        throw new Error('Слишком маленький лимит запросов к API.');
    }

    if (!translationsFile ||
        !translationsFile.ingredients ||
        typeof translationsFile.ingredients !== 'object') {
        throw new Error('Некорректный файл переводов.');
    }
}

async function getCachedContent() {
    try {
        const savedData = await AsyncStorage.getItem(CACHE_KEY);

        if (!savedData) {
            return null;
        }

        const cached = JSON.parse(savedData);

        validateContent(
            cached.manifest,
            cached.gameConfig,
            cached.translationsFile
        );

        return cached;
    } catch (error) {
        return null;
    }
}

export async function loadContent() {
    const cached = await getCachedContent();

    try {
        const manifest = await fetchJson(`${CONTENT_URL}/manifest.json`);

        validateManifest(manifest);

        if (cached &&
            cached.manifest.contentVersion === manifest.contentVersion &&
            cached.manifest.schemaVersion === manifest.schemaVersion) {
            return {
                manifest: cached.manifest,
                gameConfig: cached.gameConfig,
                ingredientTranslations: cached.translationsFile.ingredients,
                updateAvailable: false,
                isOfflineFallback: false
            };
        }

        const [gameConfig, translationsFile] = await Promise.all([
            fetchJson(`${CONTENT_URL}/${manifest.files.gameConfig}`),
            fetchJson(`${CONTENT_URL}/${manifest.files.ingredientTranslations}`)
        ]);

        validateContent(manifest, gameConfig, translationsFile);

        const newContent = {
            manifest,
            gameConfig,
            translationsFile
        };

        try {
            await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(newContent));
        } catch (error) {
        }

        return {
            manifest,
            gameConfig,
            ingredientTranslations: translationsFile.ingredients,
            updateAvailable: cached !== null,
            isOfflineFallback: false
        };
    } catch (error) {
        if (cached) {
            return {
                manifest: cached.manifest,
                gameConfig: cached.gameConfig,
                ingredientTranslations: cached.translationsFile.ingredients,
                updateAvailable: false,
                isOfflineFallback: true
            };
        }

        throw new Error(`${error.message} Сохранённой копии данных нет.`);
    }
}
