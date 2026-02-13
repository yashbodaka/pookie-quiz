console.log("Suju's Quiz ready!");

document.addEventListener('DOMContentLoaded', () => {
    const loadingScreen = document.getElementById('loading-screen');
    const gameContainer = document.getElementById('game-container');

    // Generate random clouds
    const cloudsContainer = document.querySelector('.clouds');

    // Create 5 clouds
    for (let i = 0; i < 5; i++) {
        const cloud = document.createElement('div');
        cloud.classList.add('cloud');

        // Random size class
        const sizes = ['small', 'medium', 'large'];
        const randomSize = sizes[Math.floor(Math.random() * sizes.length)];
        cloud.classList.add(randomSize);

        // Random top position
        cloud.style.top = Math.floor(Math.random() * 30) + '%';

        // Random animation delay to spread them out
        cloud.style.animationDelay = (Math.random() * -50) + 's'; // negative delay starts animation mid-way

        cloudsContainer.appendChild(cloud);
    }

    // Simulate loading time
    setTimeout(() => {
        loadingScreen.style.opacity = '0';
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
            gameContainer.classList.remove('hidden');
            setTimeout(() => {
                gameContainer.classList.add('fade-in');
                startCamera(); // Start camera after loading
            }, 50); // Small delay to allow display block to apply before opacity transition
        }, 1000); // 1s matches CSS transition
    }, 2000);

    // Camera Logic
    const video = document.getElementById('camera-stream');
    const canvas = document.getElementById('camera-canvas');
    const captureBtn = document.getElementById('capture-btn');
    const retakeBtn = document.getElementById('retake-btn');
    const startBtn = document.getElementById('start-btn');
    const userHeadPlaceholder = document.querySelector('#user-avatar .head-placeholder');
    let stream = null;

    async function startCamera() {
        try {
            stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
            video.srcObject = stream;
            video.classList.remove('hidden');
            canvas.classList.add('hidden');
        } catch (err) {
            console.error("Error accessing camera: ", err);
            showToast("Oh no! I need to see your face to make your cute avatar! Please allow camera access.");
        }
    }

    captureBtn.addEventListener('click', () => {
        const context = canvas.getContext('2d');
        // Calculate the square dimensions (min of width/height)
        const size = Math.min(video.videoWidth, video.videoHeight);

        // Calculate crop offsets to center the square
        const startX = (video.videoWidth - size) / 2;
        const startY = (video.videoHeight - size) / 2;

        // Set canvas to be square
        canvas.width = size;
        canvas.height = size;

        // Mirror the image (horizontal flip)
        context.translate(size, 0);
        context.scale(-1, 1);

        // Draw the cropped center square
        context.drawImage(video, startX, startY, size, size, 0, 0, size, size);

        // Convert to image
        const dataUrl = canvas.toDataURL('image/png');

        // Set to avatar
        userHeadPlaceholder.innerHTML = `<img src="${dataUrl}" style="width:100%; height:100%; object-fit:cover; object-position:center;">`;

        // Show/Hide UI
        video.classList.add('hidden');
        canvas.classList.remove('hidden');
        captureBtn.classList.add('hidden');
        retakeBtn.classList.remove('hidden');
        startBtn.classList.remove('hidden');
    });

    retakeBtn.addEventListener('click', () => {
        video.classList.remove('hidden');
        canvas.classList.add('hidden');
        captureBtn.classList.remove('hidden');
        retakeBtn.classList.add('hidden');
        startBtn.classList.add('hidden');
        userHeadPlaceholder.innerHTML = ''; // Clear preview
    });

    startBtn.addEventListener('click', () => {
        document.getElementById('intro-screen').classList.add('hidden');
        document.getElementById('quiz-ui').classList.remove('hidden');
        // Stop camera stream to save battery/resources
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
        startQuiz();
    });

    // Quiz Logic
    const questions = [
        {
            q: "What is my favorite color? 🎨",
            options: ["Pink", "Blue", "Black", "Rainbow"],
            correct: 0 // Pink
        },
        {
            q: "What is my favorite food? 🍕",
            options: ["Sushi", "Pizza", "Chocolate", "Momos"],
            correct: 1 // Pizza
        },
        {
            q: "Where is our dream date? 💑",
            options: ["Movie Theater", "Beach", "Picnic in Park", "Fancy Dinner"],
            correct: 1 // Beach
        },
        {
            q: "What is my favorite song? 🎵",
            options: ["Lover", "Perfect", "Baby Shark", "Heavy Metal"],
            correct: 0 // Lover
        },
        {
            q: "Who is my favorite person? ❤️",
            options: ["Batman", "The Rock", "Spiderman", "My Dog"],
            correct: 2 // Spiderman
        },
        {
            q: "What is my favorite movie? 🎬",
            options: ["Titanic", "Chennai Express", "Shrek", "Barbie"],
            correct: 1 // Chennai Express
        },
        {
            q: "What is my height? 📏",
            options: ["6'3", "5'2", "6'0", "5'8"],
            correct: 0 // 6'3
        },
        {
            q: "What is my zodiac sign? ✨",
            options: ["Leo", "Capricorn", "Scorpio", "Pisces"],
            correct: 1 // Capricorn
        },
        {
            q: "What is my dream vacation? ✈️",
            options: ["Paris", "Tokyo", "Maldives", "New York with you"],
            correct: 3 // New York with you
        },
        {
            q: "What am I scared of? 😱",
            options: ["Ghosts", "Darkness", "Dogs", "Lizards"],
            correct: 2 // Dogs
        }
    ];

    let currentQuestionIndex = 0;
    const questionText = document.getElementById('question-text');
    const optionsContainer = document.getElementById('options-container');
    const userAvatar = document.getElementById('user-avatar');
    const hostAvatar = document.getElementById('host-avatar');
    const progressBar = document.getElementById('progress-bar');
    const flower = document.getElementById('flower');
    const endScreen = document.getElementById('end-screen');
    const quizUi = document.getElementById('quiz-ui');

    function startQuiz() {
        currentQuestionIndex = 0;
        updateProgressBar();
        showQuestion();
    }

    function showQuestion() {
        if (currentQuestionIndex >= questions.length) {
            finishGame();
            return;
        }

        const q = questions[currentQuestionIndex];
        questionText.textContent = q.q;
        optionsContainer.innerHTML = '';

        q.options.forEach((opt, index) => {
            const btn = document.createElement('button');
            btn.classList.add('cute-btn', 'option-btn');
            btn.textContent = opt;
            btn.onclick = () => checkAnswer(index, q.correct);
            optionsContainer.appendChild(btn);
        });
    }

    function checkAnswer(selected, correct) {
        if (selected === correct) {
            // Correct!
            moveCloser();
            currentQuestionIndex++;
            updateProgressBar();
            setTimeout(showQuestion, 1000); // Wait for animation
        } else {
            // Incorrect!
            moveBack();
            shakeAvatar();
            showToast("Nooo! Try again! 😢");
        }
    }

    function showToast(message) {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toast-message');

        toastMessage.textContent = message;
        toast.classList.remove('hidden');
        // Trigger reflow
        void toast.offsetWidth;
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                toast.classList.add('hidden');
            }, 500); // Wait for transition
        }, 3000); // Show for 3 seconds
    }

    function moveCloser() {
        // Calculate position based on progress
        // Start: 10% (Left) to 80% (Left of host)
        // We want to end up very close, e.g., Host is at 80%, User should reach ~70%

        // Let's simpler logic: Move User closer by X% each step
        // Total steps = questions.length
        // Distance to cover = 70% - 10% = 60%
        // Step size = 60 / questions.length

        // Responsive movement
        const isMobile = window.innerWidth <= 768;
        const startPos = isMobile ? 5 : 10;
        const hostPos = isMobile ? 70 : 80;
        const targetPos = hostPos - 10; // Stop 10% before host

        const distance = targetPos - startPos;
        const stepSize = distance / questions.length;

        const currentLeft = startPos + (stepSize * (currentQuestionIndex + 1));

        userAvatar.style.left = `${currentLeft}%`;

        // Add a little hop animation
        userAvatar.classList.add('hop');
        setTimeout(() => userAvatar.classList.remove('hop'), 500);
    }

    function moveBack() {
        const stepSize = 60 / questions.length;
        const currentLeftVal = parseFloat(userAvatar.style.left) || 10;
        let newLeft = currentLeftVal - stepSize;

        if (newLeft < 10) newLeft = 10;

        userAvatar.style.left = `${newLeft}%`;
    }

    function shakeAvatar() {
        userAvatar.classList.add('shake');
        setTimeout(() => userAvatar.classList.remove('shake'), 500);
    }

    function updateProgressBar() {
        const percentage = (currentQuestionIndex / questions.length) * 100;
        progressBar.style.width = `${percentage}%`;
    }

    function finishGame() {
        quizUi.classList.add('hidden');

        // Trigger ending animation
        setTimeout(() => {
            // Host gives flower
            flower.classList.remove('hidden');

            // Position flower between avatars
            const isMobile = window.innerWidth <= 768;
            flower.style.left = isMobile ? '65%' : '75%'; // Between user (60/70) and host (70/80)
            flower.style.bottom = isMobile ? '80px' : '100px';

            flower.classList.add('bloom');

            setTimeout(() => {
                endScreen.classList.remove('hidden');
            }, 2000);
        }, 500);
    }

    document.getElementById('restart-btn').addEventListener('click', () => {
        location.reload();
    });
});
