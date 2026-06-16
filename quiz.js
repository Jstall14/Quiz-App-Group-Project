
/* 
   TIMER SYSTEM
   Controls countdown per question
*/



let TimerTime = 1;
let TimeLeft = 1;
let TimerLabel = document.getElementById("timer");
let Ticker;

/* 
   STUDENT NOTE: SCORE + GAME VARIABLES
*/

let QuestionAmount = 1;
let Difficulty = 1;
let quiz = [[], [], []];

let currentQuestion = 0;
let score = 0;
let streak = 0;
let InternalStreak = 0;
let LoserStreak = 0;
let QuizStarted = false;

/* stores points per question */
let questionScores = [];

/* 
   TIMER SETUP
*/

function TimerSetup(){
    clearInterval(Ticker);

    let timeValue = localStorage.getItem("timePerQuestion");
    TimerTime = parseInt(timeValue);

    if (TimerTime % 1 != 0 || TimerTime <= 0){
        TimerTime = 10;
    }
}

/* 
   RUN TIMER
*/

function RunTimer(){
    TimeLeft = TimerTime;
    TimerLabel.textContent = "Time Left: " + TimeLeft;
    // run ticker only if it's not already running
    if (!Ticker) Ticker = setInterval(TickDown, 1000);
}

/* 
   STOP TIMER
*/

function StopTimer(){
    clearInterval(Ticker);
    Ticker = null;
}

/* 
   TIMER COUNTDOWN + EFFECTS
*/

function TickDown(){
    TimeLeft -= 1;
    TimerLabel.textContent = "Time Left: " + TimeLeft;

    if (!QuizStarted) {
        StopTimer();
        return;
    }

    // timer warning effects
    if (TimeLeft <= TimerTime / 4) {
        TimerLabel.style.color = "red";
    } else if (TimeLeft <= TimerTime / 2) {
        TimerLabel.style.color = "orange";
    } else {
        TimerLabel.style.color = "white";
    }

    if (TimeLeft <= 0) {
        StopTimer();
        TimerLabel.style.color = "white";
        checkAnswer("Ran out of time");
    }
}

/* 
   LOAD QUESTIONS
*/

async function GetJSON() {

    let categoryValue = localStorage.getItem("category");
    let difficultyValue = localStorage.getItem("difficulty");
    let questionValue = localStorage.getItem("numQuestions");

    /* UPDATED CATEGORY SYSTEM */
    let Category = 0;
    if (categoryValue === "Math") Category = 1;
    else if (categoryValue === "Science") Category = 2;
    else if (categoryValue === "History") Category = 3;
    else if (categoryValue === "General Knowledge") Category = 4;
    else if (categoryValue === "Animals") Category = 5;
    else Category = 0; // Tester
    let File = "";

    if (Category == 1) File = './math.json';
    else if (Category == 2) File = './science.json';
    else if (Category == 3) File = './history.json';
    else if (Category == 4) File = './generalKnowledge.json';
    else if (Category == 5) File = './animals.json';
    else File = './test.json';

    if (difficultyValue === "Easy") Difficulty = 0;
    else if (difficultyValue === "Hard") Difficulty = 2;
    else Difficulty = 1;

    QuestionAmount = parseInt(questionValue);
    if (QuestionAmount <= 0 || isNaN(QuestionAmount)) QuestionAmount = 5;
    //else if (QuestionAmount > 10) QuestionAmount = 10;

    fetch(File)
    .then(Res => Res.json())
    .then(Data => {

        for (Diff = 0; Diff < 3; Diff++){
            for (Item = 0; Item < Data.Quiz[Diff].length; Item++){
                let QuizItem = {
                   question: Data.Quiz[Diff][Item].Question,
                   answers: Data.Quiz[Diff][Item].Answer,
                   correct: Data.Quiz[Diff][Item].Correct
                };

                quiz[Diff].push(QuizItem);
            }

            quiz[Diff] = quiz[Diff].sort(() => Math.random() - 0.5);
        }

        /* RESET GAME STATE */
        currentQuestion = 0;
        score = 0;
        streak = 0;
        questionScores = [];
        document.getElementById("scoreDisplay").innerText = "Score: 0";

        
        QuizStarted = true;
        loadQuestion();
    });
}

/* 
   LOAD QUESTION SYSTEM
 */

function loadQuestion()
{
    if (!QuizStarted) return;

    if (InternalStreak > 2 && Difficulty < 2) {
        InternalStreak = 0;
        Difficulty++;
    }
    if (LoserStreak > 2 && Difficulty > 0) {
        LoserStreak = 0;
        Difficulty--;
    }

    if (currentQuestion >= QuestionAmount || currentQuestion >= quiz[Difficulty].length)
    {
        StopTimer();
        QuizStarted = false;

        let breakdown = "";

        for (let i = 0; i < questionScores.length; i++) {
            breakdown += "<p>Question " + (i+1) + ": " + questionScores[i] + " pts</p>";
        }

        document.getElementById("quiz-box").innerHTML =
        `
        <h2>Results</h2>
        <p>Total Score: ${score}</p>
        ${breakdown}
        <button onclick="location.href='index.html'">Back to Menu</button>
        `;

        return;
    }

    document.getElementById("question").innerText =
        quiz[Difficulty][currentQuestion].question;

    let answersHTML = "";

    quiz[Difficulty][currentQuestion].answers.forEach((answer, index) =>
    {
        answersHTML +=
        `<button onclick="checkAnswer(${index})">${answer}</button><br>`;
    });

    document.getElementById("answers").innerHTML = answersHTML;

    RunTimer();
}

/* 
   CHECK ANSWER SYSTEM
 */

function checkAnswer(selected)
{
    let correctIndex = quiz[Difficulty][currentQuestion].correct;
    let correctAnswer = quiz[Difficulty][currentQuestion].answers[correctIndex];

    StopTimer();


    if(selected === correctIndex)
    {
        streak++;
        InternalStreak++;
        LoserStreak = 0;

        let points = 1;
        if (streak >= 5) points = 3;
        else if (streak >= 3) points = 2;

        score += points;
        document.getElementById("scoreDisplay").innerText = `Score: ${score}`;
        questionScores.push(points);

        document.body.classList.add("correct-flash");
        setTimeout(() => document.body.classList.remove("correct-flash"), 300);

        document.getElementById("feedback").innerHTML =
        "<span style='color:green'>Correct! +" + points + " pts</span>";
    }

    /* =========================
       TIME OUT
    ========================= */
    else if(selected === "Ran out of time")
    {
        streak = 0;
        InternalStreak = 0;
        LoserStreak += 1;

        questionScores.push(0);

        document.body.classList.add("wrong-flash");
        setTimeout(() => document.body.classList.remove("wrong-flash"), 300);

        document.getElementById("feedback").innerHTML =
        "<span style='color:red'>Too Slow!</span><br>Correct answer: " + correctAnswer;
    }

    /* =========================
       WRONG ANSWER
    ========================= */
    else
    {
        streak = 0;
        InternalStreak = 0;
        LoserStreak += 1;

        questionScores.push(0);

        document.body.classList.add("wrong-flash");
        setTimeout(() => document.body.classList.remove("wrong-flash"), 300);

        document.getElementById("feedback").innerHTML =
        "<span style='color:red'>Incorrect!</span><br>Correct answer: " + correctAnswer;
    }

    document.getElementById("streak").innerText =
    "Current streak: " + streak;

    setTimeout(() =>
    {
        document.getElementById("feedback").innerHTML = "";
        currentQuestion++;
        if (QuizStarted == true) loadQuestion();
    }, 500);
}

/* 
   INITIAL START
 */

TimerSetup();
GetJSON();