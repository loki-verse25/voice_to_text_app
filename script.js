const startBtn = document.getElementById('start-btn');
const stopBtn = document.getElementById('stop-btn');
const transcriptDiv = document.getElementById('transcript');
const responseBox = document.getElementById('response');

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (!SpeechRecognition) {
    alert('Your browser does not support Speech Recognition.');
} else {
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
            transcript += event.results[i][0].transcript;
        }
        transcriptDiv.textContent += transcript + '\n';
        sendToFabricAgent(transcript);
    };

    recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
    };

    startBtn.addEventListener('click', () => {
        transcriptDiv.textContent = '';
        responseBox.textContent = '';
        recognition.start();
    });

    stopBtn.addEventListener('click', () => {
        recognition.stop();
    });

    function sendToFabricAgent(query) {
        fetch("https://api.fabric.microsoft.com/v1/workspaces/5ddacba1-826f-4ea1-babd-a69f2805f3da/aiskills/31a5f05d-0952-4f47-acfa-5c328bf1c3e4/aiassistant/openai", {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ question: query })
        })
        .then(response => response.json())
        .then(data => {
            responseBox.textContent = data.answer || "No response received.";
        })
        .catch(error => {
            console.error("Error communicating with Fabric Data Agent:", error);
            responseBox.textContent = "Error fetching response.";
        });
    }
}
