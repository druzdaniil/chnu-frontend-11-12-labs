const $difficultyInputs = $('input[name="difficulty"]');
const $card = $('.card');
const $cardWord = $('.card__word');
const $cardHint = $('.card__hint');
const $prevBtn = $('.steps__btn--prev');
const $nextBtn = $('.steps__btn--next');
const $counter = $('.steps__counter');
const $input = $('.translation__input');
const $error = $('.translation__error');
const $correctValue = $('.stats__item--correct .stats__value');
const $wrongValue = $('.stats__item--wrong .stats__value');
const $modal = $('.modal');
const $modalLevel = $('.modal__level');
const $modalResult = $('.modal__result');
const $modalBtn = $('.modal__btn');

const CARDS_URL = './src/assets/cards.json';
const WORDS_PER_ROUND = 10;
const RESULT_DELAY = 600;
const ANSWER_REGEX = /^[а-яіїєґ\s-]+$/i;

const LEVELS = [
    { minPercent: 80, title: 'Високий', text: 'Чудовий результат, ви добре знаєте ці слова!' },
    { minPercent: 50, title: 'Середній', text: 'Непогано, але є що повторити' },
    { minPercent: 0, title: 'Початковий', text: 'Варто ще потренуватися' }
];

let allCards = {};
let round = [];
let currentIndex = 0;

function getDifficulty() {
    return $difficultyInputs.filter(':checked').val();
}

function shuffle(array) {
    return [...array].sort(() => Math.round() - 0.5);
}

function createRound(difficulty) {
    return shuffle(allCards[difficulty])
        .slice(0, WORDS_PER_ROUND)
        .map((card) => ({ ...card, userAnswer: '', isCorrect: null }));
}

function isAnswered(card) {
    return card.isCorrect !== null;
}

function getStats() {
    const correct = round.filter((card) => card.isCorrect === true).length;
    const wrong = round.filter((card) => card.isCorrect === false).length;

    return { correct, wrong };
}

function validateAnswer(answer) {
    if (answer === '') {
        return 'Введіть переклад слова.';
    }

    if (!ANSWER_REGEX.test(answer)) {
        return 'Використовуйте лише літери кирилиці.';
    }

    return '';
}

function showError(message) {
    $error.text(message);
    $input.toggleClass('translation__input--invalid', message !== '');
}

function renderStats() {
    const { correct, wrong } = getStats();

    $correctValue.text(correct);
    $wrongValue.text(wrong);
}

function renderCard() {
    const card = round[currentIndex];
    const hint = card.isCorrect === false ? `Правильно: ${card.translations.join(', ')}` : '';

    $cardWord.text(card.word);
    $cardHint.text(hint);
    $card
        .toggleClass('card--correct', card.isCorrect === true)
        .toggleClass('card--wrong', card.isCorrect === false);

    $input.val(card.userAnswer).prop('disabled', isAnswered(card));
    showError('');

    $counter.text(`${currentIndex + 1}/${round.length}`);
    $prevBtn.prop('disabled', currentIndex === 0);
    $nextBtn.prop('disabled', currentIndex === round.length - 1);
}

function showResult() {
    const { correct } = getStats();
    const percent = Math.round((correct / round.length) * 100);
    const level = LEVELS.find((item) => percent >= item.minPercent);

    $modalLevel.text(level.title);
    $modalResult.text(`Правильних відповідей: ${correct} з ${round.length} (${percent}%). ${level.text}`);
    $modal.addClass('modal--open');
}

function startRound() {
    round = createRound(getDifficulty());
    currentIndex = 0;

    renderStats();
    renderCard();
}

function handleCardClick() {
    const card = round[currentIndex];

    if (isAnswered(card)) {
        return;
    }

    const answer = $input.val().trim().toLowerCase();
    const error = validateAnswer(answer);
    showError(error);

    if (error) {
        $input.trigger('focus');
        return;
    }

    card.userAnswer = answer;
    card.isCorrect = card.translations.includes(answer);

    renderCard();
    renderStats();

    if (round.every(isAnswered)) {
        setTimeout(showResult, RESULT_DELAY);
    }
}

function bindEvents() {
    $card.on('click', handleCardClick);

    $input.on('input', () => showError(''));
    $input.on('keydown', (event) => {
        if (event.key === 'Enter') {
            $card.trigger('click');
        }
    });

    $prevBtn.on('click', () => {
        currentIndex--;
        renderCard();
    });

    $nextBtn.on('click', () => {
        currentIndex++;
        renderCard();
    });

    $difficultyInputs.on('change', startRound);

    $modalBtn.on('click', () => {
        $modal.removeClass('modal--open');
        startRound();
    });
}

function init() {
    $.getJSON(CARDS_URL)
        .done((data) => {
            allCards = data;
            bindEvents();
            startRound();
        })
        .fail(() => {
            $cardWord.text('Помилка завантаження');
            $cardHint.text('Запустіть сторінку через локальний сервер.');
        });
}

$(init);