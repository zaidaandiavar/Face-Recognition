const video = document.getElementById('video');
const countElement = document.getElementById('count');
const btnRegister = document.getElementById('btn-register');
const nimInput = document.getElementById('nim');
const namaInput = document.getElementById('nama');

let faceMatcher = null;
let currentDescriptor = null;

Promise.all([
    faceapi.nets.ssdMobilenetv1.loadFromUri('/models'),
    faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
    faceapi.nets.faceRecognitionNet.loadFromUri('/models')
]).then(startVideo).then(loadRegisteredFaces);

function startVideo() {
    navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
            video.srcObject = stream;
            btnRegister.innerText = "Daftar Wajah";
            btnRegister.disabled = false;
        })
        .catch(err => console.error("Webcam error:", err));
}

async function loadRegisteredFaces() {
    const response = await fetch('http://localhost:8080/api/faces/all');
    const data = await response.json();

    if (data.length > 0) {
        const labeledDescriptors = data.map(mhs => {
            const descriptorArray = new Float32Array(JSON.parse(mhs.faceDescriptor));
            return new faceapi.LabeledFaceDescriptors(`${mhs.nama} (${mhs.nim})`, [descriptorArray]);
        });
        faceMatcher = new faceapi.FaceMatcher(labeledDescriptors, 0.6);
    }
}

video.addEventListener('play', () => {
    const canvas = faceapi.createCanvasFromMedia(video);
    document.getElementById('video-container').append(canvas);
    const displaySize = { width: video.width, height: video.height };
    faceapi.matchDimensions(canvas, displaySize);

    setInterval(async () => {
        const detections = await faceapi.detectAllFaces(video)
            .withFaceLandmarks()
            .withFaceDescriptors();

        countElement.innerText = detections.length;

        if (detections.length === 1) {
            currentDescriptor = detections[0].descriptor;
        } else {
            currentDescriptor = null;
        }

        const resizedDetections = faceapi.resizeResults(detections, displaySize);
        canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);

        resizedDetections.forEach(detection => {
            let label = "Unknown";
            if (faceMatcher) {
                const bestMatch = faceMatcher.findBestMatch(detection.descriptor);
                label = bestMatch.toString();
            }
            const box = detection.detection.box;
            const drawBox = new faceapi.draw.DrawBox(box, { label: label });
            drawBox.draw(canvas);
        });
    }, 100);
});

btnRegister.addEventListener('click', async () => {
    const nim = nimInput.value;
    const nama = namaInput.value;

    if (!nim || !nama) return alert("NIM dan Nama harus diisi!");
    if (!currentDescriptor) return alert("Pastikan hanya ada 1 wajah yang terlihat jelas di kamera!");

    const descriptorArray = Array.from(currentDescriptor);
    
    const response = await fetch('http://localhost:8080/api/faces/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            nim: nim,
            nama: nama,
            faceDescriptor: JSON.stringify(descriptorArray)
        })
    });

    if (response.ok) {
        alert("Wajah berhasil didaftarkan!");
        nimInput.value = '';
        namaInput.value = '';
        loadRegisteredFaces(); 
    }
});